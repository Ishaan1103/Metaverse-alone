import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { InputComponent } from "./InputComponent";
import { ButtonComponent } from "./ButtonComponent";
import { SignInComponent } from "../routes";

export const SigninComponent = ()=>{
    const navigate = useNavigate();
    const [email,setEmail] = useState<string>("");
    const [password,setPassword] = useState<string>("");
    return <div className="flex flex-col items-center justify-evenly w-96 h-96 bg-white border-2 border-white rounded-xl px-5 shadow-lg">
        <div className="text-2xl text-blue-700 font-bold p-1.5">
            Metaverse
        </div>
        <div className="text-lg text-gray-600 font-semibold p-1.5 w-full">
        <div className="w-full font-medium">
            Email
            <InputComponent type="text" onchange={e=> setEmail(e.target.value)}>
                Enter you email
            </InputComponent>
        </div >
        <div className="w-full font-medium">
            password
            <InputComponent type="password" onchange={e => setPassword(e.target.value)}>
                Enter your password
            </InputComponent>
        </div>
        </div>
        <div className="w-full flex justify-center items-center">
            <ButtonComponent onClick={async()=>{
                const res = await SignInComponent(email,password);
                if(res.status === 200){
                    localStorage.setItem('token',res.data.token);
                    navigate("/dashboard")
                } else {
                    alert("Signup failed: " + res.data.message);
                }   
            }}>
                SignIn
            </ButtonComponent>
        </div>
    </div>
}