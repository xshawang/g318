const itemStack = document.getElementById('notification-stack');
const maxItems = 3;
const itemDuration = 5000; // 3 seconds
const additemBtn = document.getElementById('add-notification-btn');
const addItemBtn2 = document.getElementById('add-notification-btn2');
const itemNameInput = document.getElementById('notification-name');
const itemIconInput = document.getElementById('notification-icon');

let items = [];
let listItemImage = [];

function cacheImage() {
	for (let i = 0; i <= 6; i++) {
		const myImage = new Image();
		myImage.src = getIconNameByID(i);
		listItemImage.push(myImage);
	}
}
cacheImage();

function createItemTip(name, id) {
	const template = document.getElementById('notification-template');
	const item = template.querySelector('.notification').cloneNode(true);

	// Cập nhật nội dung của thông báo
	item.querySelector('.content').textContent = name;
	if (listItemImage[id] == null || listItemImage[id] == undefined)
		item.querySelector('.icon').src = getIconNameByID(id);
	else
		item.querySelector('.icon').src = listItemImage[id].src;
	item.id = id;

	return item;
}

function getIconNameByID(id) {
	let imgName = './tipDealer/hoa_hong.png';
	switch (Number(id)) {
		case 1:
			imgName = './tipDealer/hoa_hong.png';
			break;
		case 2:
			imgName = './tipDealer/coin.png';
			break;
		case 3:
			imgName = './tipDealer/dollar.png';
			break;
		case 4:
			imgName = './tipDealer/day_chuyen.png';
			break;
		case 5:
			imgName = './tipDealer/hear.png';
			break;
		case 6:
			imgName = './tipDealer/dymon.png';
			break;
		default:
			imgName = './tipDealer/hoa_hong.png';
	}

	return imgName;
}

function removeItem(item) {
	if (item && item.element) {
		// item.element.classList.add('fade-out');
		clearExistingTimeout(item);
		if (item.element && item.element.parentNode) {
			item.element.parentNode.removeChild(item.element);
		}
		items = items.filter(n => n.element !== item.element);
		updatePositionsItemTip();
		// setTimeout(() => {
		// 	if (item.element && item.element.parentNode) {
		// 		item.element.parentNode.removeChild(item.element);
		// 	}
		// 	items = items.filter(n => n.element !== item.element);
		// 	updatePositionsItemTip();
		// }, 300);
	}
}

function addEffectTipStack(name, id) {
	const existingItemIndex = items.findIndex(n => n.name === name && n.id === id);

	if (existingItemIndex !== -1) {
		let itemExits = items[existingItemIndex];
		itemExits.count++;
		itemExits.counterElement.textContent = `${itemExits.count}`;
		itemExits.counterElementX.textContent = "X";

		if (itemExits.timeoutId === null) {
		}
		else {
			clearExistingTimeout(itemExits);
		}
		itemExits.timeoutId = setTimeout(() => {


			console.log("xóa phần tử tủng");
			removeItem(itemExits);
		}, itemDuration);
	} else {
		const newItem = createItemTip(name, id);
		newItem.count = 1;
		newItem.counterElementX = newItem.querySelector('.counterX');
		newItem.counterElement = newItem.querySelector('.counter');
		newItem.timeoutId = null;

		if (items.length >= maxItems) {
			const oldestNotification = items.pop();
			oldestNotification.element.classList.add('fade-out');
			oldestNotification.element.remove();
			// setTimeout(() => {
			// 	oldestNotification.element.remove();
			// 	updatePositionsItemTip();
			// }, 300);
		}

		// Hiệu ứng fadeIn
		setTimeout(() => {
			newItem.classList.remove('fade-out');
			newItem.classList.add('fade-in');
		}, 50);

		setTimeout(() => {
			newItem.classList.remove('fade-in');
		}, 350);

		// Thiết lập timeout mới cho item mới
		newItem.timeoutId = setTimeout(() => {

			const existingItemIndex = items.findIndex(n => n.name === name && n.id === id);
			removeItem(items[existingItemIndex]);
		}, itemDuration);


		const firstItem = itemStack.firstChild;
		itemStack.insertBefore(newItem, firstItem);
		items.unshift({ name, id, element: newItem, count: 1, counterElementX: newItem.querySelector('.counterX'), counterElement: newItem.querySelector('.counter'), timeoutId: newItem.timeoutId });
		updatePositionsItemTip();

	}
}

function clearExistingTimeout(item) {
	if (item.timeoutId) {
		clearTimeout(item.timeoutId);
		item.timeoutId = null;
	}
}

function updatePositionsItemTip() {
	const notificationElements = itemStack.querySelectorAll('.notification');
	let index = 0;
	for (let i = notificationElements.length - 1; i >= 0; i--) {
		notificationElements[i].style.transitionDelay = `${index * 0.1}s`; // Thêm transition delay cho mỗi phần tử
		notificationElements[i].style.transform = `translateY(${index * 60}px)`;
		index++;
	}
}

// additemBtn.addEventListener('click', () => {
// 	const name = itemNameInput.value.trim() + Math.random() * 200;
// 	const icon = itemIconInput.value.trim();
// 	if (name && icon) {
// 		addEffectTipStack(name, icon);
// 	}
// });

// addItemBtn2.addEventListener('click', () => {
// 	const name = itemNameInput.value.trim();
// 	const icon = itemIconInput.value.trim();
// 	if (name && icon) {
// 		addEffectTipStack(name, icon);
// 	}
// });
