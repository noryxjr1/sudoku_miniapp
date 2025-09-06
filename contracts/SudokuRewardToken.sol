// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

contract SudokuRewardToken is ERC20, AccessControl {
    using ECDSA for bytes32;

    bytes32 public constant SIGNER_ROLE = keccak256("SIGNER_ROLE");
    mapping(bytes32 => bool) public usedNonces;
    mapping(address => mapping(bytes32 => bool)) public claimed;

    constructor() ERC20("Sudoku Points", "SDKP") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    struct Claim {
        address to;
        bytes32 puzzleId;
        uint256 exp;
        bytes32 nonce;
        uint256 amount;
        uint256 chainId;
        address contractAddr;
    }

    function claimWithSig(Claim calldata c, bytes calldata sig) external {
        require(block.timestamp <= c.exp, "expired");
        require(c.to == msg.sender, "recipient mismatch");
        require(c.chainId == block.chainid && c.contractAddr == address(this), "bad domain");
        require(!usedNonces[c.nonce], "nonce used");
        require(!claimed[msg.sender][c.puzzleId], "already claimed");

        bytes32 structHash = keccak256(
            abi.encode(
                keccak256("Claim(address to,bytes32 puzzleId,uint256 exp,bytes32 nonce,uint256 amount,uint256 chainId,address contractAddr)"),
                c.to, c.puzzleId, c.exp, c.nonce, c.amount, c.chainId, c.contractAddr
            )
        );
        address signer = structHash.toEthSignedMessageHash().recover(sig);
        require(hasRole(SIGNER_ROLE, signer), "invalid signature");

        usedNonces[c.nonce] = true;
        claimed[msg.sender][c.puzzleId] = true;
        _mint(c.to, c.amount);
    }

    function grantSigner(address s) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(SIGNER_ROLE, s);
    }
}
