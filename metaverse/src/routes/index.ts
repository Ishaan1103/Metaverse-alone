import axios from "axios"
import { BACKEND_URL } from "../Backend"

export const SignUpRoute = async(email:string, password:string) =>{
    try{
        const res = await axios.post(`${BACKEND_URL}/api/v1/signup`,{
            username:email,
            password:password,
            type:'admin'
        })
        return res;
    }
    catch(e:any){
        return e.response
    }
}
export const SignInComponent = async(email:string,password:string)=>{
    try{
        const res = await axios.post(`${BACKEND_URL}/api/v1/signin`,{
            username:email,
            password:password,
        })
        return res;
    }
    catch(e:any){
        return e.response
    }
}