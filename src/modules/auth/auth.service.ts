import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import { signToken, verifyToken } from "../../utils/jwt";
import { JwtPayload } from "../../types";

class AuthService {
    private async comparePassword(
        password: string,
        hashedPassword: string,
    ): Promise<boolean> {
        const result = await bcrypt.compare(password, hashedPassword);
        return result;
    }

    async loginUser(payload: { email: string; password: string }) {
        const { email, password } = payload;
        const user = await prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            throw new Error("User with this email not exists");
        }
        if (user.activeStatus === "BLOCKED") {
            throw new Error(
                "Your account has been blocked.Please contact for support.",
            );
        }
        const { password: hashedPassword, ...userInfo } = user;

        const isPasswordMatch = await this.comparePassword(
            password,
            hashedPassword,
        );
        if (!isPasswordMatch) {
            throw new Error("password is incorrect");
        }

        const { id, name, email: userEmail, role } = userInfo;

        const jwtPayload = { id, name, email: userEmail, role };

        const { accessToken, refreshToken } = signToken(jwtPayload);

        const result = {
            accessToken,
            refreshToken,
            user,
        };

        return result;
    }

    async refreshToken(refreshToken: string) {
        const verfiedRefreshToken = verifyToken(
            refreshToken,
            "refresh",
        ) as JwtPayload;
        if (!verfiedRefreshToken) {
            throw new Error("Invalid refresh token");
        }

        const user = await prisma.user.findUniqueOrThrow({
            where: { id: verfiedRefreshToken.id },
        });

        if (user.activeStatus === "BLOCKED") {
            throw new Error("User is blocked");
        }

        const jwtPayload = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        };

        const { accessToken } = signToken(jwtPayload);

        return { accessToken };
    }
}

export default new AuthService();
