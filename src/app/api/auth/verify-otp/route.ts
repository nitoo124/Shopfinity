import { ConnectDb } from "@/lib/db-connect";
import { catchError, response } from "@/lib/helperFunction";
import { zSchema } from "@/lib/zodSchema";
import { NextRequest } from "next/server";
import OTPModel from "../../../../../models/OtpModel";
import userModel from "../../../../../models/UserModel";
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

    const loggedInUserData = {
      _id: getUser._id.toString(),
      role: getUser.role,
      name: getUser.name,
      avatar: getUser.avatar,
    };

    // ✅ Create JWT
    const secret = new TextEncoder().encode(process.env.SECRET_KEY);
    const token = await new SignJWT({ loggedInUserData })
      .setIssuedAt()
      .setExpirationTime("24h")
      .setProtectedHeader({ alg: "HS256" })
      .sign(secret);

    // ✅ Set Cookie
    const cookieStore = cookies(); // no await
    cookieStore.set({
      name: "access_token",
      value: token,
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    // ✅ Remove OTP after successful login
    await getOtpData.deleteOne();

    return response(true, 200, "Login successful", { token });
  } catch (error: any) {
    return catchError(error);
  }
}
