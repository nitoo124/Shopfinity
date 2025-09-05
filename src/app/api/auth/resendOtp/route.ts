import { ConnectDb } from "@/lib/db-connect";
import { generateOTP, response } from "@/lib/helperFunction";
import { zSchema } from "@/lib/zodSchema";
import { NextRequest } from "next/server";
import userModel from "../../../../../models/UserModel";
import OTPModel from "../../../../../models/OtpModel";
import { sendMail } from "@/lib/sendMail";
import { otpEmail } from "../../../../../emails/otpEmail";

export async function POST(request: NextRequest) {
  try {
    await ConnectDb();

    // Parse body
    const payload = (await request.json()) as unknown;

    // Validate input
    const validationSchema = zSchema.pick({ email: true });
    const validatedData = validationSchema.safeParse(payload);

    if (!validatedData.success) {
      return response(
        false,
        401,
        "Invalid or missing input field.",
        validatedData.error
      );
    }

    const { email } = validatedData.data;

    // Check user existence
    const getUser = await userModel.findOne({ email });
    if (!getUser) {
      return response(false, 404, "User not found");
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

    return response(true, 200, "OTP sent successfully");
  } catch (error: any) {
    return response(false, 500, "Internal server error", error.message);
  }
}
