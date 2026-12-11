// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {Script,console2} from "forge-std/Script.sol";
import {PayableProof} from "../src/PayableProof.sol";
contract Deploy is Script {
 function run() external returns(PayableProof deployed) {
  address usdc=vm.envAddress("USDC_ADDRESS");uint256 key=vm.envUint("DEPLOYER_PRIVATE_KEY");
  vm.startBroadcast(key);deployed=new PayableProof(usdc);vm.stopBroadcast();
  console2.log("PAYABLE_PROOF_ADDRESS",address(deployed));
 }
}