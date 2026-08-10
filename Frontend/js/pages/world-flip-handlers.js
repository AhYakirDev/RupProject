function handleWorldFlipClick() {
if (!currentUser) {
showAuthModal();
return;
}
showWorldFlipStartModal();
}

function startWorldFlip() {
if (!currentUser) {
showAuthModal();
return;
}
showWorldFlipStartModal();
}

function showWorldFlipStartModal() {
const modal = document.getElementById('worldFlipStartModal');
if (modal) {
modal.style.display = 'flex';
modal.classList.add('show');
}
}

function closeWorldFlipStart() {
const modal = document.getElementById('worldFlipStartModal');
if (modal) {
modal.classList.remove('show');
setTimeout(() => {
modal.style.display = 'none';
}, 300);
}
}

function startSinglePlayer() {
closeWorldFlipStart();
initWorldAdventureGame();
showWorldFlipGameModal();
}



