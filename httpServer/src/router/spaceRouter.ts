import { Router } from "express";
import client from "../db";
import { checkUserMiddleware } from "../middleware";
import { createSpaceSchema, AddElementSchema, DeleteElementSchema } from "../types";

export const spaceRouter = Router();


spaceRouter.post("/", checkUserMiddleware, async (req, res) => {
	const body = req.body;
	const parsed = createSpaceSchema.safeParse(body);
	if (!parsed.success) {
		res.status(411).json({ message: "Invalid input" });
		return;
	}
	try {
		if (!parsed.data.mapId) {
			const space = await client.space.create({
				data: {
					name: parsed.data.name,
					width: parseInt(parsed.data.dimensions.split("x")[0]),
					height: parseInt(parsed.data.dimensions.split("x")[1]),
					creatorId: req.userId
				}
			})
			res.json({ spaceId: space.id })
			return;
		}
		const map = await client.map.findUnique({
			where: {
				id: parsed.data.mapId
			},
			select: {
				mapElements: true,
				width: true,
				height: true
			}
		})
		if (!map) {
			res.status(400).json({ message: "Map not found" })
			return;
		}
		let space = await client.$transaction(async () => {
			const space = await client.space.create({
				data: {
					name: parsed.data.name,
					width: map.width,
					height: map.height,
					creatorId: req.userId
				}
			})
			await client.spaceElements.createMany({
				data: map.mapElements.map(e => ({
					spaceId: space.id,
					elementId: e.elementId,
					x: e.x,
					y: e.y
				}))
			})
			return space;
		})
		res.json({ spaceId: space.id })
	}
	catch (e) {
		res.status(500).json({ message: "error while creating the space" })
	}
})

spaceRouter.delete("/element", checkUserMiddleware, async (req, res) => {
	const parsedData = DeleteElementSchema.safeParse(req.body);
	if (!parsedData.success) {
		res.status(411).json({ message: "Invalid Inputs" })
		return;
	}
	try {
		const space = await client.spaceElements.findUnique({
			where: {
				id: parsedData.data.id
			},
			include: {
				space: true
			}
		})
		if (!space?.space.creatorId || space.space.creatorId !== req.userId) {
			res.status(403).json({ message: "Forbidden" })
			return;
		}
		await client.spaceElements.delete({
			where: {
				id: parsedData.data.id
			}
		})
		res.json({ message: "Element deleted" });
	}
	catch (e) {
		res.status(500).json({ message: "Server issue while deleting the message" })
	}
})
spaceRouter.delete('/:spaceId', checkUserMiddleware, async (req, res) => {
	const id = req.params.spaceId;
	const space = await client.space.findUnique({
		where: {
			id
		},
		select: {
			creatorId: true
		}
	})
	if (!space) {
		res.status(400).json({ message: "Cannot find space" })
		return;
	}
	if (space.creatorId !== req.userId) {
		res.status(403).json({ message: "Not allowed to delete" })
		return;
	}
	try {
		await client.space.delete({
			where: {
				id
			},
		})
		res.json({ message: "deleted space" })
	}
	catch (e) {
		res.status(500).json({ message: "Error while deleting space" })
	}
})

spaceRouter.get("/all", checkUserMiddleware, async (req, res) => {
	try {
		let space = await client.space.findMany({
			where: {
				creatorId: req.userId
			}
		})
		res.json({
			spaces: space.map(s => ({
				id: s.id,
				name: s.name,
				thumbnail: s.thumbnail,
				dimensions: `${s.width}x${s.height}`
			}))
		})
	}
	catch (e) {
		res.status(500).json({ message: "Error while getting space" })
		return;
	}
})

spaceRouter.get("/:spaceId", checkUserMiddleware, async (req, res) => {
	const spaceId = req.params.spaceId;
	try {
		const data = await client.space.findUnique({
			where: {
				id: spaceId
			},
			include: {
				elements: {
					include: {
						element: true
					}
				}
			}
		})
		if (!data) {
			res.status(400).json({ message: "No space found" })
			return;
		}
		res.json({
			dimensions: `${data.width}x${data.height}`,
			elements: data.elements.map(e => ({
				id: e.id,
				element: {
					id: e.element.id,
					imageUrl: e.element.imageUrl,
					static: e.element.static,
					height: e.element.height,
					width: e.element.width
				},
				x: e.x,
				y: e.y
			}))
		})
	}
	catch (e) {
		res.status(500).json({ message: "Error while getting the space from spaceid" })
	}
})

spaceRouter.post("/element", checkUserMiddleware, async (req, res) => {
	const parsedData = AddElementSchema.safeParse(req.body);
	if (!parsedData.success) {
		res.status(400).json({ message: "Invalid Inputs" });
		return;
	}
	try {
		const space = await client.space.findUnique({
			where: {
				id: parsedData.data.spaceId,
				creatorId: req.userId
			},
			select: {
				width: true,
				height: true

			}
		})
		if (!space) {
			res.status(400).json({ message: "Please provide a valid space" })
			return;
		}
		await client.spaceElements.create({
			data: {
				spaceId: parsedData.data.spaceId,
				elementId: parsedData.data.elementId,
				x: parsedData.data.x,
				y: parsedData.data.y
			}
		})
		res.status(200).json({ message: "Element added" })
	}
	catch (e) {
		res.status(500).json({ message: "Server error while adding element" })
	}
})
