import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import config from "../../config";
import { CreateUserPayload } from "../../types";

class users {
    private async hashedPassword(password: string): Promise<string> {
        const hash = await bcrypt.hash(
            password,
            Number(config.bcrypt_salt_rounds),
        );
        return hash;
    }

    async createUserIntoDB(payload: CreateUserPayload) {
        const { name, email, password, profilePhoto } = payload;

        const isUserExist = await prisma.user.findUnique({
            where: { email },
        });

        // if (isUserExist) {
        //     throw new Error("User with this email already exists");
        // }

        const hashedPassword = await this.hashedPassword(password);

        const createdUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });

        await prisma.profile.create({
            data: {
                userId: createdUser.id,
                profilePhoto,
            },
        });

        const user = await prisma.user.findUnique({
            where: {
                id: createdUser.id,
                email: createdUser.email || email,
            },
            omit: { password: true },
            include: {
                profile: true,
            },
        });

        return user;
    }

    async getMyProfileFromDB(userId: string) {
        const profile = await prisma.user.findUniqueOrThrow({
            where: { id: userId },
            omit: {
                password: true,
            },
            include: {
                profile: true,
            },
        });

        return profile;
    }

    async updateMyProfileInDB(userId: string, payload: any) {
        const { name, email, profilePhoto, bio } = payload;

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                name,
                email,
                profile: {
                    update: {
                        profilePhoto,
                        bio,
                    },
                },
            },
            omit: {
                password: true,
            },
            include: {
                profile: true,
            },
        });

        return updatedUser;
    }
}

export default new users();
