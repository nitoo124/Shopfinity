import { ConnectDb } from "@/lib/db-connect"
import { catchError, generateOTP, response } from "@/lib/helperFunction"
import { zSchema } from "@/lib/zodSchema"
import { NextRequest } from "next/server"
import z from "zod"
import userModel from "../../../../../models/UserModel"
import { emailVerificationLink } from "../../../../../emails/emailVarificationLink"
import { sendMail } from "@/lib/sendMail"
import { SignJWT } from "jose"
import OTPModel from "../../../../../models/OtpModel"
import { otpEmail } from "../../../../../emails/otpEmail"

export async function POST(req: NextRequest) {
    try {
        await ConnectDb()
        const payload = await req.json()

        // ✅ Input validation
        const validationSchema = zSchema.pick({
            email: true,
        }).extend({
            password: z.string(),
        })

        const validatedData = validationSchema.safeParse(payload)
        if (!validatedData.success) {
            return response(
                false,
                401,
                "Invalid or missing input field",
                validatedData.error
            )
        }

        const { email, password } = validatedData.data

        // ✅ Get user data
        const getUser = await userModel
            .findOne({ deleteAt: null, email })
            .select("+password")

        if (!getUser) {
            return response(false, 400, "Invalid login credentials")
        }

        // ✅ Resend email verification link if not verified
        if (!getUser.isEmailVerified) {
            const secret = new TextEncoder().encode(process.env.SECRET_KEY!)
            const token = await new SignJWT({ userId: getUser._id.toString() })
                .setIssuedAt()
                .setExpirationTime("1h")
                .setProtectedHeader({ alg: "HS256" })
                .sign(secret)

            await sendMail(
                "Welcome to Shopfinity 🎉",
                email,
                emailVerificationLink(
                    `${process.env.NEXT_PUBLIC_BASE_URL}/auth/verify-email/${token}`
                )
            )

            return response(
                false,
                401,
                "Your email is not verified. We have sent a verification link to your registered email."
            )
        }

        // ✅ Password verification
        const isPasswordVerified = await getUser.comparePassword(password)
        if (!isPasswordVerified) {
            return response(false, 400, "Invalid login credentials")
        }

        // ✅ OTP generation
        await OTPModel.deleteMany({ email }) // delete old OTPs

        const otp = generateOTP()

        // ✅ Store OTP in DB
        const newOtpData = new OTPModel({
            email,
            otp,
        })
        await newOtpData.save()

        // ✅ Send OTP email
        const otpEmailStatus = await sendMail(
            "Your login verification code",
            email,
            otpEmail(otp)
        )

        if (!otpEmailStatus.success) {
            return response(false, 400, "Failed to send OTP.")
        }

        return response(true, 200, "Please verify your device with the OTP sent to your email.")

    } catch (error) {
        return catchError(error)
    }
}
