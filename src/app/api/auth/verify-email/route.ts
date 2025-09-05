import { ConnectDb } from "@/lib/db-connect";
import { catchError, response } from "@/lib/helperFunction";
import { jwtVerify } from "jose";
import { NextRequest } from "next/server";
import userModel from "../../../../../models/UserModel";

export async function POST(request:NextRequest) {
    try {
        ConnectDb()
        const {token }= await request.json()
        if (!token) {
            return response(false, 400, "Missing token.")
            
        }
    const secret = new TextEncoder().encode(process.env.SECRET_KEY!);
        const decoded = await jwtVerify(token,secret )
        const userId = decoded.payload.userId

        //get user 
        const  user = await userModel.findById(userId)
        if (!user) {
            return response(false,404, "User not found.")
            
        }

        user.isEmailVerified = true
        await user.save()
        return response(true,200, "Email verification success.")
        
    } catch (error) {
        catchError(error)
        
    }
    
}