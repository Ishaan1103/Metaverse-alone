import jwt from "jsonwebtoken";
import "dotenv/config";
import { NextFunction, Request, Response } from "express";

const PASSWORD = process.env.PASSWORD as string;

export function checkUserMiddleware(req: Request, res: Response, next: NextFunction) {
	const authHeader = req.headers["authorization"];
	const token = authHeader && authHeader.split(" ")[1];
	if (!token) {

		res.status(401).json({ error: "Please signIn again" });
		return;
	}
	try {
		const decoded = jwt.verify(token, PASSWORD) as {
			role: string, userId: string
		};
		req.userId = decoded.userId;
		next();
	}
	catch (e) {
		res.status(401).json({ error: "Invalid or expired token" })
		return;
	}
}
let temp: any;
export function checkAdminMiddleware(req: Request, res: Response, next: NextFunction) {
	const authHeader = req.headers["authorization"];

	const token = authHeader && authHeader.split(" ")[1];

	if (!token) {
		res.status(403).json({ error: "Please signIn again" });
		return;
	}
	try {
		const decoded = jwt.verify(token, PASSWORD) as {
			role: string, userId: string
		};
		temp = decoded
		if (decoded.role !== "Admin") {
			res.status(403).json({ message: "You are not allowed" })
			return;
		}
		req.userId = decoded.userId;
		next();
	}
	catch (e) {
		res.status(401).json({ error: "Invalid or expired token" })
		return;
	}
}
