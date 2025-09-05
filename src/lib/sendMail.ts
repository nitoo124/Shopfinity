// sendMail.ts
import nodemailer from "nodemailer";

export const sendMail = async (
  subject: string,
  receiver: string,
  body: string
): Promise<{ success: boolean; message?: string }> => {
  const transporter = nodemailer.createTransport({
    host: process.env.NODEMAILER_HOST,
    port: Number(process.env.NODEMAILER_PORT),
    secure: false,
    auth: {
      user: process.env.NODEMAILER_EMAIL,
      pass: process.env.NODEMAILER_PASSWORD,
    },
  });

  const options = {
    from: `"Shopfinity" <${process.env.NODEMAILER_EMAIL}>`,
    to: receiver,
    subject,
    html: body,
  };

  try {
    await transporter.sendMail(options);
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};
