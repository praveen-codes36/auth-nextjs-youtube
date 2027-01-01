
import nodemailer from "nodemailer";
import User from "@/src/models/userModel";
import bcrypt from "bcryptjs";

interface SendEmailsParams {
    email: string;
    emailType: "VERIFY" | "RESET";
    userId: string;
}

export const sendEmail = async ({
    email,
    emailType,
    userId
}: SendEmailsParams) => {
    try {
        const hashedToken = await bcrypt.hash(userId, 10);

        if (emailType === "VERIFY") {
            await User.findByIdAndUpdate(userId, {
                verifyToken: hashedToken,
                verifyTokenExpiry: Date.now() + 3600000
            });
        } else if (emailType === "RESET") {
            await User.findByIdAndUpdate(userId, {
                forgotPasswordToken: hashedToken,
                forgotPasswordTokenExpiry: Date.now() + 3600000
            });
        }

        const transporter = nodemailer.createTransport({
            host: "sandbox.smtp.mailtrap.io",
            port: 2525,
            auth: {
                user: process.env.MAILTRAP_USER,
                pass: process.env.MAILTRAP_PASS
            }
        });

        const verifyUrl = `${process.env.DOMAIN}/verifyemail?token=${encodeURIComponent(hashedToken)}`;

        const mailOptions = {
            from: "praveenjat3636@gmail.com",
            to: email,
            subject: emailType === "VERIFY"
                ? "Verify your email"
                : "Reset your password",

            html: `
                <p>
                    Click <a href="${verifyUrl}">here</a>
                    to ${emailType === "VERIFY" ? "verify your email" : "reset your password"}.
                </p>
                <p>Or copy this link:</p>
                <p>${verifyUrl}</p>
            `
        };

        const mailresponse = await transporter.sendMail(mailOptions);

        return mailresponse;

    } catch (error: unknown) {
        const message = error instanceof Error
            ? error.message
            : "Email sending failed";

        throw new Error(message);
    }
};
