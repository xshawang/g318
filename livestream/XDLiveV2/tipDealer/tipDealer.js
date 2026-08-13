
const roseContainer = document.querySelector('.tip-effect-container');
// let dealerContainer = document.querySelector('.boardDealerName');
let lbDealerName = document.querySelector('.dealerName');
let lbSessionId = document.querySelector('.sessionId');
let roseElements = [];
let crownGif = null;
let timeoutID = -1;
let lastTime = -1;
let totalAnimDuration = 0;

let crownLeftValue = '41vw';
let crownTopValue = '13vh';

const CMD_CHAT_TAIXIU_LIVE = 15008;
const CMD_CHAT_XOCDIA_LIVE = 14008;
const CMD_CHAT_XOCDIA_LIVE_V2 = 16008;
const CMD_CHAT_TAIXIU_LIVE_V2 = 17008;
const CMD_CHAT_SICBO_LIVE = 18008;
const CMD_CHAT_BACCARAT_LIVE = 19008;
const CMD_CHAT_BAUCUA_LIVE = 13008;
const CMD_CHAT_DRAGONTIGER_LIVE = 20008;

function createRoses(numRoses, imageUrl, isBigImg, animDuration, isGif, itemId) {
	//   roseContainer.innerHTML = '';
	//   roseElements = [];
	// console.log('createRoses' + numRoses, imageUrl)
	for (let i = 0; i < numRoses; i++) {
		if (isGif && itemId === 13) {//crown gif
			if (!crownGif) {
				crownGif = document.createElement('div');
				crownGif.classList.add('roseGif');
                console.log('[TipDealer] Create Crown ', crownLeftValue, crownTopValue);
				// Set the position of the crown GIF
                crownGif.style.left = this.crownLeftValue;
                crownGif.style.top = this.crownTopValue;
				crownGif.style.backgroundImage = `url(${imageUrl})`; // Đặt hình ảnh bông hoa

				roseContainer.appendChild(crownGif);
				roseElements.push(crownGif);
			}

			totalAnimDuration += animDuration;
			if (lastTime !== -1) {
				let diff = (Date.now() - lastTime) / 1000;
				totalAnimDuration -= diff;
			}
			lastTime = Date.now();

			clearTimeout(timeoutID);
			timeoutID = setTimeout(() => {
				roseContainer.removeChild(crownGif);
				crownGif = null;
				timeoutID = -1;
				lastTime = -1;
				totalAnimDuration = 0;
			}, totalAnimDuration * 1000);
		} else {
			const rose = document.createElement('div');
			if (isBigImg) {
				rose.classList.add('roseBigXD');
			} else {
				rose.classList.add('roseXD');
			}
			rose.style.left = `85%`;
			rose.style.setProperty("--endX", random(40, 85));
			rose.style.setProperty("--startY", -100);
			rose.style.animationDuration = `${random(animDuration - 0.5, animDuration)}s`;
			rose.addEventListener('animationend', removeRose);
			rose.style.backgroundImage = `url(${imageUrl})`; // Đặt hình ảnh bông hoa

			roseContainer.appendChild(rose);
			roseElements.push(rose);
		}
	}
}

function removeRose(event) {
	const rose = event.target;
	rose.removeEventListener('animationend', removeRose);
	rose.parentNode.removeChild(rose);
}

function setCrownPos(left, top) {
    this.crownLeftValue = left;
    this.crownTopValue = top;
    console.log('[TipDealer] setCrownPos ', left, top, this.crownLeftValue, this.crownTopValue);
}

function random(min = 0, max) {
	if (max === undefined) {
		max = min;
		min = 0;
	}
	return Math.random() * (max - min) + min;
}

function showDealerName(dealerName) {
	if (dealerContainer) {
		if (lbDealerName && dealerName && dealerName.length > 0) {
			lbDealerName.textContent = dealerName;
			dealerContainer.style.visibility = "visible";
		}
	}
}

function updateSessionId(sessionId) {
	if (lbSessionId) {
		lbSessionId.textContent = `${sessionId}`;
	}
}

if (urlWsTip !== undefined && urlWsTip !== null && isEnableEffectTip > 0 && urlWsTip.length > 0) {
	const wsClient = new WebSocketClient(urlWsTip, [], {
		maxReconnectAttempts: 10,
		reconnectInterval: 3000,
		pingInterval: 20000,
	});

	wsClient.registerCallback('open', () => {
		wsClient.sendMessage(`[1,${zoneName},"","",{"agentId":"1","accessToken": ${token},"reconnect":false}]`);

	});
	wsClient.registerCallback('loginSuccess', (isSuccess) => {
		console.log('WebSocketClient loginSuccess: ' + isSuccess);
		let cmdSub = "null";
		let cmdJoinGame = "";
		if (cmdChatTip == CMD_CHAT_TAIXIU_LIVE)
			cmdSub = `["6",${zoneName},"taixiu_live_gateway_plugin",{"cmd":15000}]`;
		else if (cmdChatTip == CMD_CHAT_XOCDIA_LIVE)
			cmdSub = `["6",${zoneName},"xocdia_live_gateway_plugin",{"cmd":14000}]`;
		else if (cmdChatTip == CMD_CHAT_XOCDIA_LIVE_V2)
			cmdSub = `["6",${zoneName},"xocdia_live_v2_gateway_plugin",{"cmd":16000}]`;
        else if (cmdChatTip == CMD_CHAT_TAIXIU_LIVE_V2)
			cmdSub = `["6",${zoneName},"taixiu_live_v2_gateway_plugin",{"cmd":17000}]`;
        else if (cmdChatTip == CMD_CHAT_SICBO_LIVE)
			cmdSub = `["6",${zoneName},"sicbo_live_gateway_plugin",{"cmd":18000}]`;
        else if (cmdChatTip == CMD_CHAT_BACCARAT_LIVE){
			cmdSub = `["6",${zoneName},"baccarat_live_gateway_plugin",{"cmd":19000}]`;
            cmdJoinGame = `["6",${zoneName},"baccarat_live_gateway_plugin",{"cmd":19012, "iM": false}]`;
        } else if (cmdChatTip == CMD_CHAT_DRAGONTIGER_LIVE) {
			cmdSub = `["6",${zoneName},"dragon_tiger_live_gateway_plugin",{"cmd":20000}]`;
		}
        else if (cmdChatTip == CMD_CHAT_BAUCUA_LIVE)
			cmdSub = `["6",${zoneName},"baucua_live_gateway_plugin",{"cmd":13000}]`;
		wsClient.sendMessage(cmdSub);
		if( cmdJoinGame != ""){
			wsClient.sendMessage(cmdJoinGame);
		}
	});

	wsClient.registerCallback('message', (reponse) => {
		let data = reponse[1];
		if (data !== undefined && data !== null) {
			if (data.hasOwnProperty("cmd")) {
				if (data.cmd === cmdChatTip && data.c === 999) {//chat tip
					// console.log('Tip' + data.iN);
					let id = data.iId;

					// addEffectTipStack(data.tU, id);
					// if (Number(id) > 3 && Number(id) <= 6) {
					addEffectTipBuble(id);
					// }
				}
				else if (cmdChatTip === CMD_CHAT_XOCDIA_LIVE && (data.cmd === 14000 || data.cmd === 14005 || data.cmd === 14006 || data.cmd === 14007)) {
					showDealerName(data.dlN);
				}
				else if (cmdChatTip === CMD_CHAT_TAIXIU_LIVE && (data.cmd === 15000 || data.cmd === 15005 || data.cmd === 15006 || data.cmd === 15007)) {
					showDealerName(data.dlN);
				}
				else if (cmdChatTip === CMD_CHAT_XOCDIA_LIVE_V2 && (data.cmd === 16000 || data.cmd === 16005 || data.cmd === 16006 || data.cmd === 16007)) {
					showDealerName(data.dlN);
				}
                else if (cmdChatTip === CMD_CHAT_TAIXIU_LIVE_V2 && (data.cmd === 17000 || data.cmd === 17005 || data.cmd === 17006 || data.cmd === 17007)) {
					showDealerName(data.dlN);
				}
				else if (cmdChatTip === CMD_CHAT_SICBO_LIVE && (data.cmd === 18000 || data.cmd === 18005 || data.cmd === 18006 || data.cmd === 18007)) {
					showDealerName(data.dlN);
				}
                else if (cmdChatTip === CMD_CHAT_BACCARAT_LIVE && (data.cmd === 19000 || data.cmd === 19005 || data.cmd === 19006 || data.cmd === 19007)) {
					showDealerName(data.dlN);
				}
                else if (cmdChatTip === CMD_CHAT_BAUCUA_LIVE && (data.cmd === 13000 || data.cmd === 13005 || data.cmd === 13006 || data.cmd === 13007)) {
					showDealerName(data.dlN);
				}
                else if (cmdChatTip === CMD_CHAT_DRAGONTIGER_LIVE && (data.cmd === 20000 || data.cmd === 20005 || data.cmd === 20006 || data.cmd === 20007)) {
					showDealerName(data.dlN);
				}

                if (data.cmd == 16000 || data.cmd == 16005 
					|| data.cmd == 17000 || data.cmd == 17005
                    || data.cmd == 18000 || data.cmd == 18005 
					|| data.cmd == 19000 || data.cmd == 19005
					|| data.cmd == 13000 || data.cmd == 13005
                    || data.cmd == 20000 || data.cmd == 20005
				) {
					console.log("update sid: ", data.sid);
					updateSessionId(data.sid);
				}

                if (window.onReceiveMessage) {
				    window.onReceiveMessage(data);
                }
			}
		}
	});

	wsClient.registerCallback('error', (error) => {
		// console.error('WebSocket error:', error);
	});

	wsClient.registerCallback('close', (event) => {
		// console.log('WebSocket connection closed:', event.code, event.reason);
	});

	wsClient.registerCallback('maxReconnectAttempts', () => {
		// console.error('Maximum reconnect attempts reached, closing WebSocket');
		wsClient.close();
	});

	window.addEventListener('unload', function () {
		var iframeUrl = window.location.href;
		if (wsClient != null && wsClient != undefined) {
			try {
				wsClient.close();
			} catch (error) { }
		}
		// console.log("iframe unload : ", iframeUrl);
	});

	window.addEventListener('beforeunload', function () {
		var iframeUrl = window.location.href;
		// console.log("iframe: beforeunload:" + iframeUrl);

		// if (wsClient != null && wsClient != undefined) {
		// 	wsClient.sendMessage(`[2,${zoneName}]`);
		// }
	});

	window.addEventListener('load', function () {
		var iframeUrl = window.location.href;
		// console.log("iframe: load:" + iframeUrl);
		if (wsClient != null && wsClient != undefined) {
			wsClient.connect();
		}
	});


}
else {
	console.log("urlWsTipDealer null: " + token);
}

// if (typeof urlRunning !== "undefined") {
// 	updateDealerName();
// 	setInterval(() => {
// 		updateDealerName();
// 	}, 5000);
// }

function updateDealerName() {
	const xhr = new XMLHttpRequest();
	xhr.open('GET', urlRunning + token, true);
	xhr.onload = function () {
		if (xhr.status === 200) {
			try {
				// console.log(xhr.responseText);
				let data = JSON.parse(xhr.responseText);

				if (data.hasOwnProperty("roundEnded")) {
					for (let i = 0; i < data.roundEnded.length; i++) {
						const running = data.roundEnded[i];
						if (running.hasOwnProperty("table")) {
							if (running.table.id == 101) {
								if (running.hasOwnProperty("dealerName")) {
									showDealerName(running.dealerName);
									break;
								}
							}
						}
					}
				}
			}
			catch (e) {
				console.error(e);
			};
		} else {
			console.error('Request failed. Status Code: ' + xhr.status);
		}
	}
	xhr.send();
}


function addEffectTipBuble(id) {
	let imgName = `'./XDLiveV2/tipDealer/hoa_hong.png'`;
	let num = 1;
	let isBigImg = false;
	let animDuration = 2;
	let isGif = false;

	let itemId = Number(id);
	if (itemId < 1 || itemId > 13) {
		itemId = 1;
	}

	switch (itemId) {
		case 0:
		case 1:
		case 2:
			num = 1;
			animDuration = 2;
			break;
		case 3:
			num = 1;
			animDuration = 3;
			break;
		case 4:
		case 5:
			num = 2;
			animDuration = 3;
			break;
		case 6:
			num = 2;
			animDuration = 4;
			break;
		case 7:
		case 8:
		case 9:
			num = 3;
			animDuration = 4;
			break;
		case 10:
			num = 5;
			animDuration = 5;
			break;
		case 11:
			num = 6;
			animDuration = 5;
			break;
		case 12:
			num = 7;
			animDuration = 6;
			break;
		case 13:
			num = 1;
			animDuration = 15;
			isGif = true;
			break;
		default:
			break;
	}

	if (isGif) {
		imgName = `./XDLiveV2/tipDealer/tipItem_${itemId}.gif`;
	} else {
		imgName = `./XDLiveV2/tipDealer/tipItem_${itemId}.png`;
	}

	try {
		createRoses(num, imgName + "?v=1", isBigImg, animDuration, isGif, itemId);
	} catch (error) {
		console.error(error);
	}
}