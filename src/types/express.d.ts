import { JwtPayload, RUser } from ".";

declare global {
    namespace Express {
        interface Request {
            user: JwtPayload;
        }
    }
}
