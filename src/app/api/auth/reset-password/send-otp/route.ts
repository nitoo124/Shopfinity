import { ConnectDb } from "@/lib/db-connect";
import { catchError, generateOTP, response } from "@/lib/helperFunction";
import { zSchema } from "@/lib/zodSchema";
import { NextRequest } from "next/server";
import userModel from "../../../../../../models/UserModel";
import OTPModel from "../../../../../../models/OtpModel";
import { sendMail } from "@/lib/sendMail";
import { otpEmail } from "../../../../../../emails/otpEmail";

export async function POST(request:NextRequest) {

    try {
        await ConnectDb()

        const payload = await request.json()
        const validationSchema = await zSchema.pick({
            email:true
        })

        const validatedData = validationSchema.safeParse(payload)

        if (!validatedData.success) {
            return response(false,401,"invalid or missing input", validatedData.error)
        }

        const {email} = validatedData.data
        const getUser = await
         userModel.findOne({deletedAt:null, email}).lean()

         if (!getUser) {
        return response(false,404,"user not found", validatedData.error)
    
         }
         
    // Remove old OTPs
    await OTPModel.deleteMany({ email });

    // Generate new OTP
    const otp: string = generateOTP();

    const newOtpData = new OTPModel({
      email,
      otp,
    });

    await newOtpData.save();

    // Send OTP email
    const otpSendStatus = await sendMail(
      "Your login verification code.",
      email,
      otpEmail(otp)
    );

    if (!otpSendStatus.success) {
      return response(false, 400, "Failed to resend OTP.");
    }
    return response(true, 200,"Please verify your account")
        
    } catch (error) {
        catchError(error)
        
    }
    
}