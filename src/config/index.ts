import dotenv from "dotenv";
import { env } from "process";
import path from "path";
dotenv.config({ path: path.join(process.cwd(), ".env") });

const config = {
    port: env.PORT,
    database_url: env.DATABASE_URL as string,
    app_url: env.APP_URL,
    bcrypt_salt_rounds: env.BCRYPT_SALT_ROUNDS,
    jwt_access_secret: env.JWT_ACCESS_SECRET!,
    jwt_refresh_secret: env.JWT_REFRESH_SECRET!,
    jwt_access_expires_in: env.JWT_ACCESS_EXPIRES_IN!,
    jwt_refresh_expires_in: env.JWT_REFRESH_EXPIRES_IN!,
};

export default config;
