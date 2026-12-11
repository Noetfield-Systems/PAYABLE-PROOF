// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract PayableProof is ReentrancyGuard {
    using SafeERC20 for IERC20;
    IERC20 public immutable usdc;
    uint256 public nonce;
    event PaymentRecorded(bytes32 indexed receiptId,address indexed payer,address indexed recipient,address token,uint256 amount,bytes32 paymentRef);
    error InvalidToken(); error InvalidRecipient(); error InvalidAmount();
    constructor(address usdcAddress) { if(usdcAddress==address(0)) revert InvalidToken(); usdc=IERC20(usdcAddress); }
    function pay(address recipient,uint256 amount,bytes32 paymentRef) external nonReentrant returns(bytes32 receiptId) {
        if(recipient==address(0)||recipient==address(this)) revert InvalidRecipient();
        if(amount==0) revert InvalidAmount();
        receiptId=keccak256(abi.encode(block.chainid,address(this),msg.sender,recipient,amount,paymentRef,++nonce));
        usdc.safeTransferFrom(msg.sender,recipient,amount);
        emit PaymentRecorded(receiptId,msg.sender,recipient,address(usdc),amount,paymentRef);
    }
}