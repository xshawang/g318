
const roseContainer = document.querySelector('.tip-effect-container');
let dealerContainer = document.querySelector('.boardInfo');
let lbDealerName = document.querySelector('.dealerName');
let lbSessionId = document.querySelector('.sessionId');
let lbNumberUser = document.querySelector('.numberUser');
let roseElements = [];
let crownGif = null;
let timeoutID = -1;
let lastTime = -1;
let totalAnimDuration = 0;

let crownLeftValue = '41vw';
let crownTopValue = '13vh';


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

function updateNumberUser(num) {
	if (lbNumberUser) {
		lbNumberUser.textContent = `${num}`;
	}
}

function updateSessionId(sessionId) {
	if (lbSessionId) {
		lbSessionId.textContent = `${sessionId}`;
	}
}

function addEffectTipBuble(id) {
    let imgName = `'./IdolLive/tipDealer/hoa_hong.png'`;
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
        imgName = `./IdolLive/tipDealer/tipItem_${itemId}.gif`;
	} else {
        imgName = `./IdolLive/tipDealer/tipItem_${itemId}.png`;
	}

	try {
		createRoses(num, imgName + "?v=1", isBigImg, animDuration, isGif, itemId);
	} catch (error) {
		console.error(error);
	}
}