const axios2 = require("axios");
const { WebSocket } = require("ws");

const axios = {
	post: async (...args) => {
		try {
			const res = await axios2.post(...args);
			return res;
		}
		catch (e) {
			return e.response
		}
	},
	get: async (...args) => {
		try {
			const res = await axios2.get(...args);
			return res;
		}
		catch (e) {
			return e.response
		}
	},
	put: async (...args) => {
		try {
			const res = await axios2.put(...args);
			return res;
		}
		catch (e) {
			return e.response
		}
	},
	delete: async (...args) => {
		try {
			const res = await axios2.delete(...args);
			return res;
		}
		catch (e) {
			return e.response
		}
	},
	patch: async (...args) => {
		try {
			const res = await axios2.patch(...args);
			return res;
		}
		catch (e) {
			return e.response
		}
	},
}

const BACKEND_URL = "http://localhost:3002";
const WS_URL = "ws://localhost:3001";

async function createUserandSignIn() {
	let username = "ishaan" + Math.random();
	let password = "temp" + Math.random();
	await axios.post(`${BACKEND_URL}/api/v1/signup`, {
		username,
		password,
		type: "admin"
	})
	let res = await axios.post(`${BACKEND_URL}/api/v1/signin`, {
		username,
		password
	})
	return { id: res.data.token };
}


async function createAvatar(id) {
	let res = await axios.post(`${BACKEND_URL}/api/v1/admin/avatar`, {
		imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
		name: "Timmy"
	}, {
		headers: {
			Authorization: `Bearer ${id}`
		}
	})
	return { avatar: res.data.avatarId }
}

async function createElement(token) {
	let res = await axios.post(`${BACKEND_URL}/api/v1/admin/element`, {
		imageUrl: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
		width: 1,
		height: 1,
		static: true
	}, {
		headers: {
			authorization: `Bearer ${token}`
		}
	})
	return res.data.id
}


async function createMap(token, el1, el2, el3, el4) {
	let res = await axios.post(`${BACKEND_URL}/api/v1/admin/map`, {
		thumbnail: "https://thumbnail.com/a.png",
		dimensions: "100x200",
		name: "100 person interview room",
		defaultElements: [{
			elementId: el1,
			x: 20,
			y: 20
		}, {
			elementId: el2,
			x: 18,
			y: 20
		}, {
			elementId: el3,
			x: 19,
			y: 20
		}, {
			elementId: el4,
			x: 19,
			y: 20
		}
		]
	}, {
		headers: {
			authorization: `Bearer ${token}`
		}
	})
	return res.data.id
}

async function createSpace(mapId, token) {
	let res = await axios.post(`${BACKEND_URL}/api/v1/space`, {
		name: "Test",
		dimensions: "100x200",
		mapId
	}, {
		headers: {
			authorization: `Bearer ${token}`
		}
	})
	return res.data.spaceId
}

describe("Authentication", () => {
	afterAll(async () => {
		await axios.get(`${BACKEND_URL}/api/v1/delete`)
	})
	let reUse_username;
	let reUse_password;
	test("testing Signup with right Credentials", async () => {
		let username = "ishaan" + Math.random();
		let password = "temp" + Math.random();
		reUse_username = username;
		reUse_password = password;
		let res = await axios.post(`${BACKEND_URL}/api/v1/signup`, {
			username,
			password,
			type: "admin"
		});
		expect(res.status).toBe(200);
		expect(res.data.userId).toBeDefined();
	})
	test("Testing signup to give error when using same username", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/signup`, {
			username: reUse_username,
			password: reUse_password,
			type: "admin"
		});
		expect(res.status).toBe(400)
	})
	test("testing Signup with wrong Credentials", async () => {
		let password = "temp" + Math.random();
		let res = await axios.post(`${BACKEND_URL}/api/v1/signup`, {
			password,
			type: "Admin"
		});
		expect(res.status).toBe(411);
	})
	test("testing signin request with right credentials", async () => {
		let username = "ishaan" + Math.random();
		let password = "temp" + Math.random();

		let res1 = await axios.post(`${BACKEND_URL}/api/v1/signup`, {
			username,
			password,
			type: "admin"
		});

		expect(res1.status).toBe(200);

		let res2 = await axios.post(`${BACKEND_URL}/api/v1/signin`, {
			username,
			password,
		});

		expect(res2.status).toBe(200);
		expect(res2.data.token).toBeDefined();
	})
	test("testing singin request with wrong credentials", async () => {
		let username = "ishaan" + Math.random();
		let password = "temp" + Math.random();

		let res1 = await axios.post(`${BACKEND_URL}/api/v1/signup`, {
			username,
			password,
			type: "admin"
		});

		expect(res1.status).toBe(200);

		let res2 = await axios.post(`${BACKEND_URL}/api/v1/signin`, {
			username: "wrongCredentials",
			password,
		});

		expect(res2.status).toBe(404);
	})

	test("testing singin request without credentials", async () => {
		let res2 = await axios.post(`${BACKEND_URL}/api/v1/signin`, {
			password: reUse_password,
		});
		expect(res2.status).toBe(411);
	})
})

describe("User information page", () => {
	let token;
	let avatarId;
	beforeAll(async () => {
		const { id } = await createUserandSignIn();
		token = id;
		const { avatar } = await createAvatar(token);
		avatarId = avatar;
	})
	afterAll(async () => {
		await axios.get(`${BACKEND_URL}/api/v1/delete`)
	})
	test("testing the selected avatar request with wrong credentials", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/user/metadata`, {
			avatarId: "RANDOM_ID_NO_ONE_USE"
		},
			{
				headers: {
					authorization: `Bearer ${token}`
				}
			})
		expect(res.status).toBe(400);
	})

	test("testing the selected avatar request with right credentials", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/user/metadata`, {
			avatarId: avatarId
		}, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200);
	})
	test("testing the avatar without correct Authorization header", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/user/metadata`, {
			avatarId
		}, {
			headers: {
				authorization: `Bearer ${token}asdadsad`
			}
		})
		expect(res.status).toBe(401);
	})
	test("testing metadata without header", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/user/metadata`, {
			avatarId,
		})
		expect(res.status).toBe(401);
	})

	test("GET available avatar", async () => {
		let res = await axios.get(`${BACKEND_URL}/api/v1/avatars`, {
			headers:
			{
				Authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200)
		expect(res.data).toHaveProperty("avatars");
		expect(res.data.avatars.length).not.toBe(0);
		expect(Array.isArray(res.data.avatars)).toBe(true);
		res.data.avatars.forEach(avatar1 => {
			expect(avatar1).toEqual(
				expect.objectContaining({
					id: expect.any(String),
					imageUrl: expect.any(String),
					name: expect.any(String),
				}),
			)
		})
	})

	test("GET available avatar without token", async () => {
		let res = await axios.get(`${BACKEND_URL}/api/v1/avatars`)
		expect(res.status).toBe(401);
	})


	test("GET available avatar wrong", async () => {
		let res = await axios.get(`${BACKEND_URL}/api/v1/avatars`, {
			headers:
			{
				Authorization: `Bearer assdaad${token}`
			}
		})
		expect(res.status).toBe(401);
	})

	test("Get other users metadata ", async () => {

		const id1 = createUserandSignIn();
		const id2 = createUserandSignIn();
		const id3 = createUserandSignIn();

		createAvatar(id1.id);
		createAvatar(id2.id);
		createAvatar(id3.id);

		let res = await axios.get(`${BACKEND_URL}/api/v1/user/metadata/bulk?ids=[${id1.id}, ${id2.id}, ${id3.id}]`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200);
		expect(res.data).toHaveProperty("avatars")
		expect(res.data.avatars).not.toBe(0)
		expect(Array.isArray(res.data.avatars)).toBe(true)
		res.data.avatars.forEach(avatar => {
			expect(avatar).toEqual(
				expect.objectContaning({
					userId: expect.any(String),
					imageUrl: expect.any(String)
				}),
			)
		})
	})
})

describe("Space Dashboard", () => {
	let token;
	let avatarId;
	let mapId;
	beforeAll(async () => {
		const { id } = await createUserandSignIn();
		token = id;
		const { avatar } = await createAvatar(token);
		avatarId = avatar;
		let el1 = await createElement(token);
		let el2 = await createElement(token);
		let el3 = await createElement(token);
		let el4 = await createElement(token);
		let map = await createMap(token, el1, el2, el3, el4);
		mapId = map
	})
	afterAll(async () => {
		await axios.get(`${BACKEND_URL}/api/v1/delete`)
	})
	test("create a Space with right credentials", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/space`, {
			name: "Test",
			dimensions: "100x200",
			mapId
		}, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200);
		expect(res.data.spaceId).toBeDefined()
	})
	test("create a space without a map", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/space`, {
			name: "Test",
			dimensions: "100x200",
		}, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200);
		expect(res.data.spaceId).toBeDefined()
	})
	test("create a Space with wrong credentials", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/space`, {
			dimensions: "100x200",
			mapId
		}, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(411);
		expect(res.data.spaceId).toBeUndefined()
	})

	test("create a Space without token", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/space`, {
			name: "Test",
			dimensions: "100x200",
			mapId
		})
		expect(res.status).toBe(401);
		expect(res.data.spaceId).toBeUndefined()
	})

	test("Delete a space with same user who created", async () => {
		let spaceId = await createSpace(mapId, token);
		let res = await axios.delete(`${BACKEND_URL}/api/v1/space/${spaceId}`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200)
	})

	test("Delete a space with other user who not created", async () => {
		let { id } = await createUserandSignIn();
		let spaceId = await createSpace(mapId, token);
		let res = await axios.delete(`${BACKEND_URL}/api/v1/space/${spaceId}`, {
			headers: {
				authorization: `Bearer ${id}`
			}
		})
		expect(res.status).toBe(403)
	})

	test("Delete a space without token", async () => {
		let spaceId = await createSpace(mapId, token);
		let res = await axios.delete(`${BACKEND_URL}/api/v1/space/${spaceId}`)
		expect(res.status).toBe(401)
	})
	test("Get my existing spaces", async () => {
		await createSpace(mapId, token);
		let res = await axios.get(`${BACKEND_URL}/api/v1/space/all`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200)
		expect(res.data).toHaveProperty("spaces")
		expect(res.data.spaces.length).not.toBe(0);
	})

	test("Get 0 length array as my space", async () => {
		let { id } = await createUserandSignIn();
		let res = await axios.get(`${BACKEND_URL}/api/v1/space/all`, {
			headers: {
				authorization: `Bearer ${id}`
			}
		})
		expect(res.status).toBe(200)
		expect(res.data).toHaveProperty("spaces")
		expect(res.data.spaces.length).toBe(0);
	})

	test("should not Getting my space without token", async () => {
		let res = await axios.get(`${BACKEND_URL}/api/v1/space/all`)
		expect(res.status).toBe(401)
		expect(res.data.spaces).toBeUndefined();
	})
})

describe("Arena Endpoint test", () => {
	let token;
	let avatarId;
	let mapId;
	beforeAll(async () => {
		const { id } = await createUserandSignIn();
		token = id;
		const { avatar } = await createAvatar(token);
		avatarId = avatar;
		let el1 = await createElement(token);
		let el2 = await createElement(token);
		let el3 = await createElement(token);
		let el4 = await createElement(token);
		let map = await createMap(token, el1, el2, el3, el4);
		mapId = map
	})
	afterAll(async () => {
		await axios.get(`${BACKEND_URL}/api/v1/delete`)
	})
	test("Get a Space", async () => {
		const spaceId = await createSpace(mapId, token);
		let res = await axios.get(`${BACKEND_URL}/api/v1/space/${spaceId}`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200);
		expect(res.data.dimensions).toBe("100x200");
		expect(res.data.elements.length).toBe(4);
	})

	test("Get error when send wrong id", async () => {
		const spaceId = await createSpace(mapId, token);
		let res = await axios.get(`${BACKEND_URL}/api/v1/space/${spaceId}1231312`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(400);
		expect(res.data.dimensions).toBeUndefined();
	})

	test("Delete a element to a space", async () => {
		const spaceId = await createSpace(mapId, token);
		let res = await axios.get(`${BACKEND_URL}/api/v1/space/${spaceId}`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		const temp = await axios.delete(`${BACKEND_URL}/api/v1/space/element`, {
			data: {
				id: res.data.elements[0].id
			},
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(temp.status).toBe(200)
		let other_res = await axios.get(`${BACKEND_URL}/api/v1/space/${spaceId}`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(other_res.status).toBe(200);
		expect(other_res.data.dimensions).toBe("100x200");
		expect(other_res.data.elements.length).toBe(3);
	})

	test("Add a element outside dimensions", async () => {
		let new_ele = await createElement(token);
		const spaceId = await createSpace(mapId, token);
		await axios.post(`${BACKEND_URL}/api/v1/space/element`, {
			elementId: new_ele,
			spaceId: spaceId,
			x: 21000000000,
			y: 19000000000
		})

		let other_res = await axios.get(`${BACKEND_URL}/api/v1/space/${mapId}`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(other_res.status).toBe(400)
		expect(other_res.data.elements).toBeUndefined();
	})

	test("Add a element outside dimensions", async () => {
		const spaceId = await createSpace(mapId, token);
		let res = await axios.get(`${BACKEND_URL}/api/v1/space/${spaceId}`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		let new_ele = await createElement(token);
		const temp = await axios.post(`${BACKEND_URL}/api/v1/space/element`, {
			elementId: new_ele,
			spaceId: spaceId,
			x: 21,
			y: 19
		}, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(temp.status).toBe(200)
		let other_res = await axios.get(`${BACKEND_URL}/api/v1/space/${spaceId}`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(other_res.status).toBe(200)
		expect(other_res.data.elements.length).toBe(res.data.elements.length + 1)
	})
	test("See all available elements", async () => {
		await axios.post(`${BACKEND_URL}/api/v1/admin/element`, {
			imageUrl: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
			width: 1,
			height: 1,
			static: true
		}, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		let res = await axios.get(`${BACKEND_URL}/api/v1/elements`, {
			headers: {
				authorization: `Bearer ${token}`
			}
		})
		expect(res.status).toBe(200);
		expect(res.data.elements.length).not.toBe(0);
	})
})

describe("Admin Request test", () => {
	let admin_token;
	let user_token;
	beforeAll(async () => {
		const { id } = await createUserandSignIn();
		admin_token = id;
		let un = "ishaan" + Math.random()
		await axios.post(`${BACKEND_URL}/api/v1/signup`, {
			username: un,
			password: "123random",
			type: "user"
		})
		temp = await axios.post(`${BACKEND_URL}/api/v1/signin`, {
			username: un,
			password: "123random",
		})
		user_token = temp.data.token
	})
	afterAll(async () => {
		await axios.get(`${BACKEND_URL}/api/v1/delete`)
	})
	test("Create an element as admin", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/admin/element`,
			{
				imageUrl: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
				width: 1,
				height: 1,
				static: true
			}, {
			headers: {
				authorization: `Bearer ${admin_token}`
			}
		})
		expect(res.status).toBe(200);
		expect(res.data).toHaveProperty("id");
	})

	test("Create an element as user", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/admin/element`,
			{
				imageUrl: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
				width: 1,
				height: 1,
				static: true // weather or not the user can sit on top of this element (is it considered as a collission or not)
			}, {
			headers: {
				authorization: `Bearer ${user_token}`
			}
		})
		expect(res.status).toBe(403);
		expect(res.data.id).toBeUndefined();
	})
	test("testing Update an element with both user and admin token", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/admin/element`,
			{
				imageUrl: "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRCRca3wAR4zjPPTzeIY9rSwbbqB6bB2hVkoTXN4eerXOIkJTG1GpZ9ZqSGYafQPToWy_JTcmV5RHXsAsWQC3tKnMlH_CsibsSZ5oJtbakq&usqp=CAE",
				width: 1,
				height: 1,
				static: true
			}, {
			headers: {
				authorization: `Bearer ${admin_token}`
			}
		})
		const updated_res = await axios.put(`${BACKEND_URL}/api/v1/admin/element/${res.data.id}`, {
			imageUrl: "123123.png"
		}, {
			headers: {
				authorization: `Bearer ${admin_token}`
			}
		})
		expect(updated_res.status).toBe(200)

		const updated_res2 = await axios.put(`${BACKEND_URL}/api/v1/admin/element/${res.data.id}`, {
			imageUrl: "123123.png"
		}, {
			headers: {
				authorization: `Bearer ${user_token}`
			}
		})
		expect(updated_res2.status).toBe(403)
	})
	test("create an avatar endpoint", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/admin/avatar`, {
			imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
			name: "Timmy"
		}, {
			headers: {
				authorization: `Bearer ${admin_token}`
			}
		})
		expect(res.status).toBe(200)
		expect(res.data).toHaveProperty("avatarId")
	})

	test("create an avatar endpoint non admin", async () => {
		let res = await axios.post(`${BACKEND_URL}/api/v1/admin/avatar`, {
			imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm3RFDZM21teuCMFYx_AROjt-AzUwDBROFww&s",
			name: "Timmy"
		}, {
			headers: {
				authorization: `Bearer ${user_token}`
			}
		})
		expect(res.status).toBe(403)
		expect(res.data.avatarId).toBeUndefined()
	})
	test("testing creating a map", async () => {
		let el1 = await createElement(admin_token);
		let el2 = await createElement(admin_token);
		let el3 = await createElement(admin_token);
		let el4 = await createElement(admin_token);
		let res = await axios.post(`${BACKEND_URL}/api/v1/admin/map`, {
			thumbnail: "https://thumbnail.com/a.png",
			dimensions: "100x200",
			name: "100 person interview room",
			defaultElements: [{
				elementId: el1,
				x: 20,
				y: 20
			}, {
				elementId: el2,
				x: 18,
				y: 20
			}, {
				elementId: el3,
				x: 19,
				y: 20
			}, {
				elementId: el4,
				x: 19,
				y: 20
			}]
		}, {
			headers: {
				authorization: `bearer ${admin_token}`
			}
		})
		expect(res.status).toBe(200);
		expect(res.data).toHaveProperty("id");
	})

	test("testing creating a map with usertoken", async () => {
		let el1 = await createElement(admin_token);
		let el2 = await createElement(admin_token);
		let el3 = await createElement(admin_token);
		let el4 = await createElement(admin_token);
		let res = await axios.post(`${BACKEND_URL}/api/v1/admin/map`, {
			thumbnail: "https://thumbnail.com/a.png",
			dimensions: "100x200",
			name: "100 person interview room",
			defaultElements: [{
				elementId: el1,
				x: 20,
				y: 20
			}, {
				elementId: el2,
				x: 18,
				y: 20
			}, {
				elementId: el3,
				x: 19,
				y: 20
			}, {
				elementId: el4,
				x: 19,
				y: 20
			}]
		}, {
			headers: {
				authorization: `bearer ${user_token}`
			}
		})
		expect(res.status).toBe(403);
		expect(res.data.id).toBeUndefined();
	})
})


describe("WebSocket tests", () => {
	let adminToken;
	let adminUserId;
	let userToken;
	let userId;
	let el1Id;
	let el2Id;
	let mapId;
	let spaceId;
	let ws1;
	let ws2;
	let ws1messages = [];
	let ws2messages = [];
	let userX;
	let userY;
	let adminX;
	let adminY;

	function waitForAndPopLatestMessage(messageArray) {
		return new Promise(resolve => {
			if (messageArray.length > 0) {
				resolve(messageArray.shift())
			}
			else {
				let interval = setInterval(() => {
					if (messageArray.length > 0) {
						resolve(messageArray.shift())
						clearInterval(interval);
					}
				}, 100)
			}
		})
	}

	async function setupHttp() {
		let username = `ishaan${Math.random()}`
		let password = 'temp12'
		const adminSignupResponse = await axios.post(`${BACKEND_URL}/api/v1/signup`, {
			username,
			password,
			type: "admin"
		})
		adminUserId = adminSignupResponse.data.userId;
		const adminSignInResponse = await axios.post(`${BACKEND_URL}/api/v1/signin`, {
			username,
			password,
		})
		adminToken = adminSignInResponse.data.token;

		const userSignupResponse = await axios.post(`${BACKEND_URL}/api/v1/signup`, {
			username: `${username}-user`,
			password,
			type: "user"
		})
		userId = userSignupResponse.data.userId;
		const userSignInResponse = await axios.post(`${BACKEND_URL}/api/v1/signin`, {
			username: `${username}-user`,
			password,
		})
		userToken = userSignInResponse.data.token;
		const element1res = await createElement(adminToken);
		el1Id = element1res
		const element2res = await createElement(adminToken);
		el2Id = element2res
		const el3Id = await createElement(adminToken);
		const el4Id = await createElement(adminToken);
		const map = await createMap(adminToken, el1Id, el2Id, el3Id, el4Id);
		mapId = map;
		const space = await createSpace(mapId, adminToken);
		spaceId = space;
	}

	async function setupWs() {
		ws1 = new WebSocket(WS_URL);
		ws1.onmessage = (event) => {
			ws1messages.push(JSON.parse(event.data))
		}
		await new Promise(r => {
			ws1.onopen = r
		})
		ws2 = new WebSocket(WS_URL);
		ws2.onmessage = (event) => {
			ws2messages.push(JSON.parse(event.data))
		}
		await new Promise((r) => {
			ws2.onopen = r
		})
	}

	beforeAll(async () => {
		await setupHttp();
		await setupWs();
	})
	afterAll(async () => {
		await axios.get(`${BACKEND_URL}/api/v1/delete`, {
			headers: {
				authorization: `Bearer ${adminToken}`
			}
		})
		ws1.close();
		ws2.close();
	})

	test("Get Back For joining the space", async () => {
		ws1.send(JSON.stringify({
			type: "join",
			payload: {
				spaceId: spaceId,
				token: adminToken
			}
		}))
		ws2.send(JSON.stringify({
			type: "join",
			payload: {
				spaceId: spaceId,
				token: userToken
			}
		}))
		const message1 = await waitForAndPopLatestMessage(ws1messages);
		const message2 = await waitForAndPopLatestMessage(ws2messages);
		const message3 = await waitForAndPopLatestMessage(ws1messages);
		expect(message1.type).toBe("space-joined");
		expect(message1.payload.users.length).toBe(0)
		expect(message2.type).toBe("space-joined");
		expect(message2.payload.users.length).toBe(1)
		expect(message3.type).toBe("user-joined")
		expect(message3.payload.userId).toBe(userId)
		userX = message2.payload.spawn.x;
		userY = message2.payload.spawn.y;
		expect(message3.payload.x).toBe(userX)
		expect(message3.payload.y).toBe(userY)
		adminX = message1.payload.spawn.x;
		adminY = message1.payload.spawn.y;

	})
	test("User Should be rejected if move across boundaries", async () => {
		ws1.send(JSON.stringify({
			type: "move",
			payload: {
				x: 999999,
				y: 999999
			}
		}))
		const message = await waitForAndPopLatestMessage(ws1messages);
		expect(message.type).toBe("movement-rejected")
		expect(message.payload.x).toBe(adminX)
		expect(message.payload.y).toBe(adminY)
	})

	test("User Should be rejected if move 2 block", async () => {
		ws1.send(JSON.stringify({
			type: "move",
			payload: {
				x: adminX + 2,
				y: adminY
			}
		}))
		const message = await waitForAndPopLatestMessage(ws1messages);
		expect(message.type).toBe("movement-rejected")
		expect(message.payload.x).toBe(adminX)
		expect(message.payload.y).toBe(adminY)
	})
	test("Correct movement should be broadcasted to the other socket in the room", async () => {
		ws1.send(JSON.stringify({
			type: "move",
			payload: {
				x: adminX + 1,
				y: adminY
			}
		}))
		const message = await waitForAndPopLatestMessage(ws2messages);
		expect(message.type).toBe("movement")
		expect(message.payload.x).toBe(adminX + 1)
		expect(message.payload.y).toBe(adminY)
		expect(message.payload.userId).toBe(adminUserId);
	})

	test("If a user leaves, the other users receive a leave event", async () => {
		ws1.close()
		const message = await waitForAndPopLatestMessage(ws2messages);
		expect(message.type).toBe("user-left")
		expect(message.payload.userId).toBe(adminUserId);
	})
})
