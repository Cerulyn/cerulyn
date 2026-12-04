// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Verifier deployed on the Cerulyn settlement chain.
interface ICerulynVerifier {
    /// @return true only if a commitment for `jobId` exists and matches `outputHash`.
    function verify(bytes32 jobId, bytes32 outputHash) external view returns (bool);
}

/// @title CerulynConsumer
/// @notice Example contract that only acts on AI outputs proven by the Cerulyn network.
///         Here: a vault that updates its risk parameter from a verified model forecast.
contract CerulynConsumer {
    ICerulynVerifier public immutable verifier;
    address public immutable keeper;

    uint256 public riskBps;      // current risk parameter, in basis points
    bytes32 public lastJobId;    // job that produced the current value

    event RiskUpdated(bytes32 indexed jobId, uint256 riskBps);

    error NotKeeper();
    error Unverified();
    error OutOfRange();

    constructor(ICerulynVerifier _verifier, address _keeper) {
        verifier = _verifier;
        keeper = _keeper;
    }

    /// @param jobId  Cerulyn job ID of the forecast.
    /// @param output Raw model output, ABI-encoded as a single uint256 (basis points).
    function updateRisk(bytes32 jobId, bytes calldata output) external {
        if (msg.sender != keeper) revert NotKeeper();
        if (!verifier.verify(jobId, keccak256(output))) revert Unverified();

        uint256 value = abi.decode(output, (uint256));
        if (value > 10_000) revert OutOfRange();

        riskBps = value;
        lastJobId = jobId;
        emit RiskUpdated(jobId, value);
    }
}
