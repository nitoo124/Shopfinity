// helperFunction.ts
import { NextResponse } from "next/server";

export function response(
  success: boolean,
  statusCode: number,
  message: string,
  data: any = {}
) {
  return NextResponse.json({
    success,
    statusCode,
    message,
    data,
  });
}

export const catchError = (error: any, customMsg?: string) => {
  // handling duplicate key error
  if (error.code === 11000) {
    const keys = Object.keys(error.keyPattern).join(",");
    error.message = `Duplicate field ${keys}. This field value must be unique.`;
  }

  let errorObj: { message: string; error?: any } = {
    message: customMsg || "Internal server error.",
  };

  if (process.env.NODE_ENV === "development") {
    errorObj = {
      message: error.message,
      error,
    };
  }

return NextResponse.json(
  {
    success: false,
    statusCode: error.code || 500,
    message: errorObj.message,
    error: errorObj,
  },
  { status: error.code || 500 }
)
};

export const generateOTP =()=>{
  const otp = Math.floor(100000 + Math.random()*900000).toString()
  return otp
}
