import jwt from "jsonwebtoken";

const secretKey : string = process.env["JWT_SECRET"] as string;

const generateJWT = (payload: string, sessionId: string) => {
    return jwt.sign({ user: payload, sessionId: sessionId}, secretKey, { expiresIn: '5minutes' });
}

const generateRefreshToken = (payload: string, sessionId: string) => {
    return jwt.sign({ user: payload, sessionId: sessionId}, secretKey, { expiresIn: '7days' });
}

const verifyJWT = (token: string, ignoreExpiration: boolean = false): { user: string; sessionId: string } | null => {
    try{
        // this will return me {user: "userId", sessionId: "sessionId", iat: "timestamp", exp: "timestamp"}
        const decodedToken = jwt.verify(token, secretKey, { ignoreExpiration }) as {user: string, sessionId: string};
        return decodedToken;
    }catch(error){
        console.error('Error verifying JWT token:', error);
        throw error;
    }
}

export {generateJWT, generateRefreshToken, verifyJWT};