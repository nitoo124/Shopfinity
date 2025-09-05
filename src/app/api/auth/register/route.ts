import { NextRequest } from "next/server";
import { ConnectDb } from "../../../../lib/db-connect";
import { zSchema } from "../../../../lib/zodSchema";
import { catchError, response } from "@/lib/helperFunction";
import userModel from "../../../../../models/UserModel";
import { SignJWT } from "jose";
import { sendMail } from "@/lib/sendMail";
import {  emailVerificationLink} from "../../../../../emails/emailVarificationLink";

export async function POST(req: NextRequest) {
  try {
    await ConnectDb();

    // validation schema
    const validationSchema = zSchema.pick({
      name: true,
      email: true,
      password: true,
    });

    const payload = await req.json();
    const validatedData = validationSchema.safeParse(payload);

    if (!validatedData.success) {
      return response(
        false,
        401,
        "Invalid or missing input field",
        validatedData.error
      );
    }

    const { name, email, password } = validatedData.data;

    // check if user already registered
    const checkUser = await userModel.exists({ email });
    if (checkUser) {
      return response(false, 400, "User already registered.");
    }

    const newRegistration = new userModel({
      name,
      email,
      password,
    });

    await newRegistration.save();

    const secret = new TextEncoder().encode(process.env.SECRET_KEY!);
    const token = await new SignJWT({ userId: newRegistration._id.toString() })
      .setIssuedAt()
      .setExpirationTime("1h")
      .setProtectedHeader({ alg: "HS256" })
      .sign(secret);

    // send welcome email
    await sendMail(
      "Welcome to Shopfinity 🎉",
      email,
      emailVerificationLink(
        `${process.env.NEXT_PUBLIC_BASE_URL}/auth/verify-email/${token}`
      )
    );

    return response(
      true,
      200,
      "Registration success, please verify your email address"
    );
  } catch (error: any) {
    return catchError(error, "User registration failed");
  }
}
