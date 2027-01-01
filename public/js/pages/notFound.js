import { printReceipt } from '../utils/animations.js';

const receipt = document.querySelector('#receipt');
const now = new Date();

document.querySelector('#receipt-date').textContent = now.toLocaleDateString('en-GB', { dateStyle: 'medium' });
document.querySelector('#receipt-time').textContent = now.toLocaleTimeString('en-GB', { timeStyle: 'short' });
document.querySelector('#receipt-address').textContent = location.pathname; // the address that does not exist

receipt.classList.remove('invisible'); // hidden until now, so it does not flash before it is printed
printReceipt(receipt);

document.querySelector('#print-again').addEventListener('click', () => printReceipt(receipt));
