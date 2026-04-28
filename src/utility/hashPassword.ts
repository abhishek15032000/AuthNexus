import bcrypt from "bcrypt";

const hashPassword = async (password: string) : Promise<string> => {
    const hashedPassword = await bcrypt.hash(password, parseInt(process.env["SALT_ROUNDS"] as string));
    return hashedPassword;
}

const comparePassword = async (password: string, hash: string) : Promise<boolean> => {
    const comparedPassword = await bcrypt.compare(password, hash);
    return comparedPassword;
}

export {hashPassword, comparePassword}