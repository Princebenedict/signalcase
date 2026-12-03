// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// Stores only a SHA-256 commitment per evidence record. No files, no personal data.
contract SignalCaseRegistry {
    struct Record {
        bytes32 fileHash;
        address owner;
        uint64 registeredAt;
        bool withdrawn;
    }

    mapping(bytes32 => Record) private records;

    event Registered(bytes32 indexed idKey, bytes32 fileHash, address indexed owner);
    event Withdrawn(bytes32 indexed idKey);

    function register(bytes32 idKey, bytes32 fileHash) external {
        require(fileHash != bytes32(0), "empty hash");
        require(records[idKey].owner == address(0), "already registered");
        records[idKey] = Record(fileHash, msg.sender, uint64(block.timestamp), false);
        emit Registered(idKey, fileHash, msg.sender);
    }

    /// Marks the record as withdrawn by its owner. The earlier commitment stays on chain.
    function withdraw(bytes32 idKey) external {
        Record storage r = records[idKey];
        require(r.owner == msg.sender, "not owner");
        r.withdrawn = true;
        emit Withdrawn(idKey);
    }

    function get(bytes32 idKey) external view returns (Record memory) {
        return records[idKey];
    }

    function check(bytes32 idKey, bytes32 fileHash) external view returns (bool) {
        Record memory r = records[idKey];
        return r.owner != address(0) && !r.withdrawn && r.fileHash == fileHash;
    }
}
