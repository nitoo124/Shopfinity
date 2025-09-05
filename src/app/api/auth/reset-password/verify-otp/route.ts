import { ConnectDb } from "@/lib/db-connect";
import { catchError, response } from "@/lib/helperFunction";
import { zSchema } from "@/lib/zodSchema";
import { NextRequest } from "next/server";
import OTPModel from "../../../../../../models/OtpModel";
import userModel from "../../../../../../models/UserModel";
import { SignJWT } from "jose";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    await ConnectDb();

    const payload = (await request.json()) as unknown;

    // ✅ Validate input
    const validationSchema = zSchema.pick({
      otp: true,
      email: true,
    });

    const validatedData = validationSchema.safeParse(payload);
    if (!validatedData.success) {
      return response(
        false,
        401,
        "Invalid or missing input field",
        validatedData.error
      );
    }

    const { email, otp } = validatedData.data;

    // ✅ Check OTP
    const getOtpData = await OTPModel.findOne({ email, otp });
    if (!getOtpData) {
      return response(false, 404, "Invalid or expired OTP.");
    }

    // ✅ Check User
    const getUser = await userModel.findOne({ deletedAt: null, email }).lean();
    if (!getUser) {
      return response(false, 404, "User not found.");
    }

    
    // ✅ Remove OTP after successful login
    await getOtpData.deleteOne();

    return response(true, 200, "OTP verified");
  } catch (error: any) {
    return catchError(error);
  }
}