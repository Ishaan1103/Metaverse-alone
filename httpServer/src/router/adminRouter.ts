import { Router } from "express";
import { checkAdminMiddleware } from "../middleware";
import { adminAvatarSchema, createElement, updateElement, createMapSchema } from "../types/index";
import client from "../db";

export const adminRouter = Router();

adminRouter.post("/element", checkAdminMiddleware, async (req, res) => {
	const parsedData = createElement.safeParse(req.body);
	if (!parsedData.success) {
		res.status(411).json({ message: "Invalid Inputs" })
		return;
	}
	try {
		const ele = await client.element.create({
			data: {
				width: parsedData.data.width,
				height: parsedData.data.height,
				static: parsedData.data.static,
				imageUrl: parsedData.data.imageUrl
			}
		})
		res.json({ id: ele.id })
	}
	catch (e) {
		res.status(500).json({ message: "Error while processing create element" });
	}
})

adminRouter.put("/element/:elementId", checkAdminMiddleware, async (req, res) => {
	const eleId = req.params.elementId;
	const parsedData = updateElement.safeParse(req.body);
	if (!parsedData.success) {
		res.status(411).json({ message: "Invalid Inputs" })
		return;
	}
	try {
		await client.element.update({
			where: {
				id: eleId
			},
			data: {
				imageUrl: parsedData.data.imageUrl
			}
		})
		res.json({ message: "Element changed" })
	}
	catch (e) {
		res.status(500).json({ message: "Error while updating element" })
	}
})

adminRouter.post("/avatar", checkAdminMiddleware, async (req, res) => {
	const body = req.body;
	const parsedData = adminAvatarSchema.safeParse(body);
	if (!parsedData.success) {
		res.status(411).json({ message: "Invalid Inputs" })
		return;
	}
	try {
		let data = await client.avatar.create({
			data: {
				imageUrl: parsedData.data.imageUrl,
				name: parsedData.data.name,
			}
		})
		res.json({ avatarId: data.id })
	}
	catch (e) {
		res.status(500).json({ message: "Server error while creating avatar" })
	}
})

adminRouter.post("/map", checkAdminMiddleware, async (req, res) => {
	const parsedData = createMapSchema.safeParse(req.body);
	if (!parsedData.success) {
		res.status(400).json({ message: "Invalid input" });
		return;
	}
	try {
		const map = await client.map.create({
			data: {
				height: parseInt(parsedData.data.dimensions.split("x")[1]),
				name: parsedData.data.name,
				width: parseInt(parsedData.data.dimensions.split("x")[0]),
				thumbnail: parsedData.data.thumbnail,
				mapElements: {
					create: parsedData.data.defaultElements.map(e => ({
						elementId: e.elementId,
						x: e.x,
						y: e.y
					}))
				}
			}
		})
		res.json({ id: map.id })
	}
	catch (e) {
		res.status(500).json({ message: "Server error while creating a map" })
	}
})
