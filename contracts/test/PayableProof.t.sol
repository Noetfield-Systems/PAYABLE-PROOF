// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {Test} from "forge-std/Test.sol";
import {Vm} from "forge-std/Vm.sol";
import {PayableProof} from "../src/PayableProof.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
contract MockUSDC is ERC20 { constructor() ERC20("Mock USDC","USDC"){} function mint(address to,uint256 amount) external {_mint(to,amount);} }
contract PayableProofTest is Test {
 PayableProof proof; MockUSDC token; address alice=address(0xA11CE); address bob=address(0xB0B);
 event PaymentRecorded(bytes32 indexed receiptId,address indexed payer,address indexed recipient,address token,uint256 amount,bytes32 paymentRef);
 function setUp() public {token=new MockUSDC();proof=new PayableProof(address(token));token.mint(alice,1_000_000);vm.prank(alice);token.approve(address(proof),type(uint256).max);}
 function testTransfersAndEmits() public {bytes32 ref=keccak256("invoice-001");vm.recordLogs();vm.prank(alice);bytes32 id=proof.pay(bob,125_000,ref);Vm.Log[] memory logs=vm.getRecordedLogs();assertTrue(id!=bytes32(0));assertTrue(logs.length>=2);assertEq(logs[logs.length-1].topics[0],keccak256("PaymentRecorded(bytes32,address,address,address,uint256,bytes32)"));assertEq(token.balanceOf(bob),125_000);assertEq(token.balanceOf(alice),875_000);}
 function testRejectsZeroAmount() public {vm.prank(alice);vm.expectRevert(PayableProof.InvalidAmount.selector);proof.pay(bob,0,bytes32(0));}
 function testRejectsZeroRecipient() public {vm.prank(alice);vm.expectRevert(PayableProof.InvalidRecipient.selector);proof.pay(address(0),1,bytes32(0));}
 function testRequiresAllowance() public {vm.prank(alice);token.approve(address(proof),0);vm.prank(alice);vm.expectRevert();proof.pay(bob,1,bytes32(0));}
}