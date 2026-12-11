//~ Imports

import Peer from 'peerjs';
import { Enum } from './enums.js';
import { State } from './state.js';
import { sleep } from './utils.js';

//~ Types

/**
  * @typedef {import('../core/effectRegistry.js').EffectPayloadMap} EffectPayloadMap
  */

/**
 * @typedef {{
 *  type: Enum["SyncType"]["PlayerUpdate"],
 *  id: string,
 *  x: number?,
 *  y: number?,
 *  z: number?,
 *  health: number?,
 * 	kills: number?,
 * }} SyncType_PlayerUpdate
 */

/**
 * @typedef {{
 *  type: Enum["SyncType"]["PlayerAdded"],
 *  id: string,
 * }} SyncType_PlayerAdded
 */

/**
 * @typedef {{
 *  type: Enum["SyncType"]["PlayerSpawnUpdate"],
 * 	id: string,
 * 	spawned: boolean,
 * }} SyncType_PlayerSpawnUpdate
 */

/**
 * @typedef {{
 *  type: Enum["SyncType"]["InvokeOtherPlayers"],
 * }} SyncType_InvokeOtherPlayers
 */

/**
 * @typedef {{
 *   [K in keyof EffectPayloadMap]: {
 *     type: Enum["SyncType"]["SpawnEffect"],
 *     effectName: K,
 *     data: EffectPayloadMap[K]
 *   }
 * }[keyof EffectPayloadMap]} SyncType_SpawnEffect
 */

/**
 * @typedef {{
 *  type: Enum["SyncType"]["Damage"],
 * 	id: string,
 *  damage: number,
 * }} SyncType_Damage
 */

/**
 * @typedef {{
 *  type: Enum["SyncType"]["ApplyVelocity"],
 *  x?: number,
 *  y?: number,
 *  z?: number,
 *  scalar?: number,
 *  applyType?: "add" | "subtract" | "multiply" | "divide" | "set" | "max"
 * }} SyncType_ApplyVelocity
 */

/**
 * @typedef {{
 * 	id: string,
 * 	method: Enum["Gamemode"]
 * 	reply?: boolean
 * }} SyncType_OnConnect
 */

/**
 * @typedef {{
 * 	id: string,
 * 	state: Enum["InviteState"]
 * }} SyncType_Invite
 */

/**
 * @typedef {{
 *  PLAYER_UPDATE: SyncType_PlayerUpdate,
 *  PLAYER_ADDED: SyncType_PlayerAdded,
 *  PLAYER_SPAWN_UPDATE: SyncType_PlayerSpawnUpdate,
 *  INVOKE_OTHERS: SyncType_InvokeOtherPlayers,
 *  SPAWN_EFFECT: SyncType_SpawnEffect,
 *  DAMAGE: SyncType_Damage,
 *  APPLY_VELOCITY: SyncType_ApplyVelocity,
 *  ON_CONNECT: SyncType_OnConnect,
 * 	INVITE: SyncType_Invite
 * }} SyncTypeData
 */

//~ Constants

const peer = new Peer();

const DataRecievedCallbacks = {};
const DataSendingCallbacks = {};
const PlayerAddedCallbacks = {};
const PlayerRemovedCallbacks = {};
const PeerConnOpenedCallbacks = {};

const PendingInvites = {};
const ConnectedPeers = {};

//~ Variables

/**
 * @type {string?}
 */
let clientId = null;

//~ Helper Functions

function initPlayer(conn) {
	if (ConnectedPeers[conn.peer] === conn) return;
	if (ConnectedPeers[conn.peer]) ConnectedPeers[conn.peer].close();

	if (Object.keys(ConnectedPeers).length >= 1 && State.GameMode === Enum.Gamemode.Versus) {
		console.log("Cannot initialize new player while in 1v1.");
		conn.close();
		return;
	}

	console.log(`Initializing other player with id ${conn.peer}.`);

	ConnectedPeers[conn.peer] = conn;

	let connOpenSuccessful = false;
	let handleDisconnect = () => {
		if (ConnectedPeers[conn.peer] === conn) {
			console.log(`Player disconnected: ${conn.peer}`);

			if (connOpenSuccessful) {
				Object.values(PlayerRemovedCallbacks).forEach(callback => {
					callback(conn.peer);
				});
			}

			delete ConnectedPeers[conn.peer];
			delete State.Players[conn.peer];
		}
	}

	let initConnections = () => {
		conn.on('data', (data) => {
			if (data.type === Enum.SyncType.OnConnect) {
				if (data.method === Enum.Gamemode.Versus) {
					if (State.GameMode && State.GameMode !== Enum.Gamemode.Versus) {
						console.log("Already in another game mode. Disconnecting.");
						conn.close();
						return;
					}

					if (State.GameMode === Enum.Gamemode.Versus && Object.keys(State.Players).length >= 1) {
						console.log("Already in a 1v1 match. Disconnecting.");
						conn.close();
						return;
					}

					if (PendingInvites[conn.peer]) {
						return;
					}

					PendingInvites[conn.peer] = true;
					console.log("1v1 invite incoming.");

					Object.values(DataRecievedCallbacks).forEach(callback => {
						callback({
							type: Enum.SyncType.Invite,
							id: data.id,
							state: Enum.InviteState.Sent,
						});
					});

					return;
				} else if (data.method !== State.GameMode) {
					console.log("Invalid join method. Disconnecting.");
					conn.close();
				} else {
					console.log(`Connected to ${conn.peer} succesfully.`);

					if (!data.reply) {
						sendData(Enum.SyncType.OnConnect, {
							id: clientId,
							method: State.GameMode,
							reply: true,
						}, conn);
					}
					
					State.Players[conn.peer] = {
						Connection: conn,
						State: {
							Name: "Opponent",
							Kills: 0,
							Health: 100,
						}
					}

					connOpenSuccessful = true;
					Object.values(PlayerAddedCallbacks).forEach(callback => {
						callback(conn.peer);
					});
				}

				return;
			}

			if (data.type === Enum.SyncType.PlayerAdded) {
				if (data.id === clientId || ConnectedPeers[data.id]) return;

				if (clientId < data.id) {
					let newConn = peer.connect(data.id);
					newConn.on('open', () => {
						initPlayer(newConn);
					});
				}

				let conn = peer.connect(data.id);

				conn.on('open', () => {
					initPlayer(conn);
				});

				return;
			}

			if (data.type === Enum.SyncType.InvokeOtherPlayers) {
				if (State.GameMode !== Enum.Gamemode.FFA) return;

				Object.keys(ConnectedPeers).forEach(id => {
					if (id === conn.peer) return;
					console.log(`Sending other peer id to ${conn.peer}, with id ${id}.`);
					sendData(Enum.SyncType.PlayerAdded, { id: id }, conn);
				});

				return;
			}
			
			if (data.type === Enum.SyncType.Invite) {
				if (data.state === Enum.InviteState.Accept) {
					delete PendingInvites[conn.peer];
					State.GameMode = Enum.Gamemode.Versus;
					State.Players[conn.peer] = State.Players[conn.peer] || {
						Connection: conn,
						State: {
							Name: "Opponent",
							Kills: 0,
							Health: 100,
						}
					}
					connOpenSuccessful = true;
					Object.values(PlayerAddedCallbacks).forEach(callback => {
						callback(conn.peer);
					});
				} else if (data.state === Enum.InviteState.Decline) {
					delete PendingInvites[conn.peer];
					console.log("Invite not accepted. Disconnecting.");
					conn.close();
				}
			}

			Object.values(DataRecievedCallbacks).forEach(callback => {
				callback(data);
			});
		});

		onDataSending(Enum.SyncType.Invite, (data, targetConn) => {
			const peerId = targetConn?.peer || conn.peer;
			if (data.state === Enum.InviteState.Accept) {
				delete PendingInvites[peerId];

				State.GameMode = Enum.Gamemode.Versus;
				State.Players[peerId] = State.Players[peerId] || {
					Connection: conn,
					State: {
						Name: "Opponent",
						Kills: 0,
						Health: 100,
					}
				}

				connOpenSuccessful = true;
				Object.values(PlayerAddedCallbacks).forEach(callback => {
					callback(peerId);
				});
			} else if (data.state === Enum.InviteState.Decline) delete PendingInvites[peerId];
		}, `${conn.peer}_INVITE`);

		conn.on('close', handleDisconnect);
		conn.on('error', handleDisconnect);

		Object.values(PeerConnOpenedCallbacks).forEach(callback => {
			callback(conn, conn.peer);
		});
	}

	if (conn.open) {
		initConnections();
	} else {
		conn.on('open', () => initConnections());
	}
}

//~ Main

peer.on('open', (id) => {
	console.log('My peer ID is: ' + id);
	clientId = id;
});

peer.on('connection', (conn) => {
	console.log('A player connected to us!');
	initPlayer(conn);
});

//~ Public API

/**
 * @template {keyof SyncTypeData} T
 * @param {T} type
 * @param {SyncTypeData[T]} data
 * @param {any?} conn
 * @returns {void}
 */
export function sendData(type, data, conn) {
	if (Object.keys(ConnectedPeers).length === 0) return;

	data.type = type;

	Object.values(DataSendingCallbacks).forEach(callback => {
		callback(data, conn);
	});

	if (conn) conn.send(data);
	else {
		Object.keys(ConnectedPeers).forEach(id => {
			let peerConn = ConnectedPeers[id];
			peerConn.send(data);
		});
	}
}

/**
 * @param {(id: string) => (void)} callback
 * @param {K} name
 * @returns {() => (void)}
 */
export function onPlayerAdded(callback, name) {
	PlayerAddedCallbacks[name] = callback;
	return () => delete PlayerAddedCallbacks[name];
}

/**
 * @param {(id: string) => (void)} callback
 * @param {string} name
 * @returns {() => (void)}
 */
export function onPlayerRemoved(callback, name) {
	PlayerRemovedCallbacks[name] = callback;
	return () => delete PlayerRemovedCallbacks[name];
}

/**
 * @param {(conn: any, id: string) => (void)} callback
 * @param {string} name
 * @returns {() => (void)}
 */
export function onPeerConnectionOpened(callback, name) {
	PeerConnOpenedCallbacks[name] = callback;
	return () => delete PeerConnOpenedCallbacks[name];
}

/**
 * @template {keyof SyncTypeData} T
 * @param {T} type
 * @param {(data: SyncTypeData[T]) => (void)} callback
 * @param {string} name
 * @returns {() => (void)
 */
export function onDataRecieved(type, callback, name) {
	DataRecievedCallbacks[name] = (data) => {
		if (data && data.type === type) {
			callback(data);
		}
	}
	return () => delete DataRecievedCallbacks[name];
}

/**
 * @template {keyof SyncTypeData} T
 * @param {T} type
 * @param {(data: SyncTypeData[T], conn?: any) => (void)} callback
 * @param {string} name
 * @returns {() => (void)
 */
export function onDataSending(type, callback, name) {
	DataSendingCallbacks[name] = (data, conn) => {
		if (data && data.type === type) {
			callback(data, conn);
		}
	}
	return () => delete DataSendingCallbacks[name];
}

/**
 * @returns {string?}
 */
export function getClientId() {
	return clientId;
}

/**
 * @param {string} id
 * @returns {any?}
 */
export function getConn(id) {
	return ConnectedPeers[id];
}

/**
 * @param {string} id
 */
export async function connectToPeer(id) {
	console.log('Connecting to:', id);

	let conn = peer.connect(id);
	if (!conn) return false;

	let success = false;

	conn.on('open', () => {
		success = true;

		console.log('Successfully connected to the host!');

		initPlayer(conn);
	});

	await new Promise(async (resolve) => {
		let elapsed = 0;
		while (elapsed < 3000) {
			elapsed += 100;
			if (success) break;
			await sleep(100);
		}
		resolve(success);
	}).catch();

	return success;
}