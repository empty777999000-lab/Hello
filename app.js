const stakingAddress = "0x368E6e2eb54D0c4F0bdC79381343A92BE3A193dE";
const usdtAddress = "0x52D896ff34D797efe460dB898DDa1edE0bfe4a9b";

const stakingABI = [
 {"inputs":[],"name":"claim","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"fund","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"ownerWithdraw","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"stake","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"internalType":"address","name":"_usdt","type":"address"}],"stateMutability":"nonpayable","type":"constructor"},
 {"inputs":[],"name":"unstake","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[],"name":"dailyRate","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
 {"inputs":[],"name":"owner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},
 {"inputs":[],"name":"USDT","outputs":[{"internalType":"contract IERC20","name":"","type":"address"}],"stateMutability":"view","type":"function"},
 {"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"users","outputs":[
   {"internalType":"uint256","name":"amount","type":"uint256"},
   {"internalType":"uint256","name":"lastUpdate","type":"uint256"},
   {"internalType":"uint256","name":"reward","type":"uint256"}
 ],"stateMutability":"view","type":"function"}
];

const erc20ABI = [
 "function approve(address spender, uint256 amount) returns (bool)",
 "function balanceOf(address account) view returns (uint256)",
 "function decimals() view returns (uint8)"
];

let provider, signer, staking, usdt, user;

document.getElementById("connectBtn").onclick = connect;

async function connect(){

 if(!window.ethereum){
   alert("Metamask not found");
   return;
 }

 provider = new ethers.providers.Web3Provider(window.ethereum);
 await provider.send("eth_requestAccounts", []);

 signer = provider.getSigner();
 user = await signer.getAddress();

 staking = new ethers.Contract(stakingAddress, stakingABI, signer);
 usdt = new ethers.Contract(usdtAddress, erc20ABI, signer);

 document.getElementById("wallet").innerText = user;

 loadData();
}

async function loadData(){

 const dec = await usdt.decimals();

 const bal = await usdt.balanceOf(user);
 document.getElementById("balance").innerText =
   ethers.utils.formatUnits(bal, dec);

 const u = await staking.users(user);

 document.getElementById("staked").innerText =
   ethers.utils.formatUnits(u.amount, dec);

 document.getElementById("reward").innerText =
   ethers.utils.formatUnits(u.reward, dec);
}

async function stake(){

 const amount = document.getElementById("amount").value;

 if(amount < 1){
   alert("Minimum 1 USDT");
   return;
 }

 const dec = await usdt.decimals();
 const value = ethers.utils.parseUnits(amount, dec);

 const s = document.getElementById("status");

 try{

   s.innerText = "Approving...";
   let tx = await usdt.approve(stakingAddress, value);
   await tx.wait();

   s.innerText = "Staking...";
   tx = await staking.stake(value);
   await tx.wait();

   s.innerText = "Done";
   loadData();

 }catch(e){
   s.innerText = "Failed";
 }
}

async function claim(){
 try{
   const tx = await staking.claim();
   await tx.wait();
   loadData();
 }catch(e){}
}

async function unstake(){
 try{
   const tx = await staking.unstake();
   await tx.wait();
   loadData();
 }catch(e){}
}
