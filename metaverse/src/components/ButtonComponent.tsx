import type { ReactNode } from "react"

export const ButtonComponent = ({
    children,
    onClick,
}:{
    children:ReactNode;
    onClick:()=>void;
}) =>{
    return <div onClick={onClick} className="bg-blue-500 text-white w-full text-center px-4 py-2 rounded-md outline-none hover:bg-blue-600 cursor-pointer">
        {children}
    </div> 
}