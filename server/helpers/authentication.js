import User from "../models/User.js"
import { verifyToken } from "./jwt.js"

export default async function authentication(req) {
  const {authorization} = req.headers
        if(!authorization){
            throw new Error("Unauthorized")
        }
        const [tokenType, token] = authorization.split(" ")
        if(tokenType !== "Bearer" || !token){
            throw new Error("Invalid token")
        }
        const payload = verifyToken(token)
        
        const user = await User.getUserById(payload._id)
        if(!user){
             throw new Error ("Unauthorized")
        }

        const {password, ...rest} = user
  return rest;
}
