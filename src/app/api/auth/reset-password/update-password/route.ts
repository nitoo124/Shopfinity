import { ConnectDb } from "@/lib/db-connect";
import { catchError, response } from "@/lib/helperFunction";
import { zSchema } from "@/lib/zodSchema";
import { NextRequest } from "next/server";
import userModel from "../../../../../../models/UserModel";

export async function PUT(request: NextRequest) {
    try {
        await ConnectDb();

        const payload = await request.json();

        const validationSchema = zSchema.pick({
            email: true,
            password: true,
        });

        const validatedData = validationSchema.safeParse(payload); // ✅ fixed

        if (!validatedData.success) {
            return response(
                false,
                401,
                "Invalid or missing input field",
                validatedData.error
            );
        }

        const { email, password } = validatedData.data;

        const getUser = await userModel
            .findOne({ deletedAt: null, email })
            .select("+password");

        if (!getUser) {
            return response(false, 404, "User not found");
        }

        getUser.password = password;
        await getUser.save();

        return response(true, 200, "Password update success");
    } catch (error) {
        return catchError(error); // ✅ added return
    }
}
