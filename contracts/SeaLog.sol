// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title SeaLog - Logbook Aktivitas Kapal Nelayan
/// @notice Menyimpan data kapal, pelayaran, dan hasil tangkapan pada blockchain.
contract SeaLog {
    uint8 public constant VOYAGE_ACTIVE = 1;
    uint8 public constant VOYAGE_COMPLETED = 2;

    address public immutable contractOwner;

    uint256 public vesselCounter;
    uint256 public voyageCounter;
    uint256 public catchCounter;

    struct Vessel {
        uint256 id;
        string name;
        string registrationNumber;
        string vesselType;
        uint256 capacityKg;
        address vesselOwner;
        bool active;
    }

    struct Voyage {
        uint256 id;
        uint256 vesselId;
        string departureLocation;
        string destination;
        uint256 departureTime;
        uint256 arrivalTime;
        uint8 status;
        address captain;
    }

    struct CatchRecord {
        uint256 id;
        uint256 voyageId;
        string fishType;
        uint256 weightGram;
        string location;
        uint256 timestamp;
        string ipfsCID;
        address recorder;
    }

    mapping(uint256 => Vessel) private vessels;
    mapping(uint256 => Voyage) private voyages;
    mapping(uint256 => CatchRecord) private catchRecords;

    mapping(uint256 => mapping(address => bool)) public isCaptain;
    mapping(bytes32 => bool) private registrationExists;
    mapping(uint256 => uint256) public activeVoyageByVessel;

    mapping(address => uint256[]) private ownerVesselIds;
    mapping(uint256 => uint256[]) private vesselVoyageIds;
    mapping(uint256 => uint256[]) private voyageCatchIds;

    error Unauthorized();
    error VesselNotFound();
    error VoyageNotFound();
    error CatchNotFound();
    error InvalidAddress();
    error InvalidInput();
    error InvalidVoyageStatus();
    error DuplicateRegistration();

    event VesselRegistered(
        uint256 indexed vesselId,
        address indexed vesselOwner,
        string name,
        string registrationNumber
    );
    event CaptainAssigned(uint256 indexed vesselId, address indexed captain);
    event CaptainRevoked(uint256 indexed vesselId, address indexed captain);
    event VoyageStarted(
        uint256 indexed voyageId,
        uint256 indexed vesselId,
        address indexed captain,
        uint256 departureTime
    );
    event CatchRecorded(
        uint256 indexed catchId,
        uint256 indexed voyageId,
        address indexed recorder,
        string fishType,
        uint256 weightGram,
        string ipfsCID
    );
    event VoyageCompleted(
        uint256 indexed voyageId,
        uint256 indexed vesselId,
        uint256 arrivalTime
    );
    event VesselDeactivated(uint256 indexed vesselId);

    constructor() {
        contractOwner = msg.sender;
    }

    modifier vesselExists(uint256 vesselId) {
        if (vesselId == 0 || vesselId > vesselCounter) revert VesselNotFound();
        _;
    }

    modifier voyageExists(uint256 voyageId) {
        if (voyageId == 0 || voyageId > voyageCounter) revert VoyageNotFound();
        _;
    }

    modifier onlyVesselOwner(uint256 vesselId) {
        if (vessels[vesselId].vesselOwner != msg.sender) revert Unauthorized();
        _;
    }

    modifier onlyAuthorized(uint256 vesselId) {
        if (
            vessels[vesselId].vesselOwner != msg.sender &&
            !isCaptain[vesselId][msg.sender]
        ) revert Unauthorized();
        _;
    }

    function registerVessel(
        string calldata name,
        string calldata registrationNumber,
        string calldata vesselType,
        uint256 capacityKg
    ) external returns (uint256 vesselId) {
        if (
            bytes(name).length == 0 ||
            bytes(registrationNumber).length == 0 ||
            bytes(vesselType).length == 0 ||
            capacityKg == 0
        ) revert InvalidInput();

        bytes32 registrationHash = keccak256(bytes(registrationNumber));
        if (registrationExists[registrationHash]) revert DuplicateRegistration();

        vesselId = ++vesselCounter;
        vessels[vesselId] = Vessel({
            id: vesselId,
            name: name,
            registrationNumber: registrationNumber,
            vesselType: vesselType,
            capacityKg: capacityKg,
            vesselOwner: msg.sender,
            active: true
        });

        registrationExists[registrationHash] = true;
        ownerVesselIds[msg.sender].push(vesselId);

        emit VesselRegistered(vesselId, msg.sender, name, registrationNumber);
    }

    function assignCaptain(
        uint256 vesselId,
        address captain
    ) external vesselExists(vesselId) onlyVesselOwner(vesselId) {
        if (captain == address(0) || captain == msg.sender) revert InvalidAddress();
        if (isCaptain[vesselId][captain]) revert InvalidInput();

        isCaptain[vesselId][captain] = true;
        emit CaptainAssigned(vesselId, captain);
    }

    function revokeCaptain(
        uint256 vesselId,
        address captain
    ) external vesselExists(vesselId) onlyVesselOwner(vesselId) {
        if (captain == address(0)) revert InvalidAddress();
        if (!isCaptain[vesselId][captain]) revert InvalidInput();

        isCaptain[vesselId][captain] = false;
        emit CaptainRevoked(vesselId, captain);
    }

    function startVoyage(
        uint256 vesselId,
        string calldata departureLocation,
        string calldata destination
    ) external vesselExists(vesselId) onlyAuthorized(vesselId) returns (uint256 voyageId) {
        Vessel storage vessel = vessels[vesselId];

        if (!vessel.active) revert InvalidInput();
        if (activeVoyageByVessel[vesselId] != 0) revert InvalidVoyageStatus();
        if (
            bytes(departureLocation).length == 0 ||
            bytes(destination).length == 0
        ) revert InvalidInput();

        voyageId = ++voyageCounter;
        voyages[voyageId] = Voyage({
            id: voyageId,
            vesselId: vesselId,
            departureLocation: departureLocation,
            destination: destination,
            departureTime: block.timestamp,
            arrivalTime: 0,
            status: VOYAGE_ACTIVE,
            captain: msg.sender
        });

        activeVoyageByVessel[vesselId] = voyageId;
        vesselVoyageIds[vesselId].push(voyageId);

        emit VoyageStarted(voyageId, vesselId, msg.sender, block.timestamp);
    }

    function addCatchRecord(
        uint256 voyageId,
        string calldata fishType,
        uint256 weightGram,
        string calldata location,
        string calldata ipfsCID
    ) external voyageExists(voyageId) returns (uint256 catchId) {
        Voyage storage voyage = voyages[voyageId];

        if (voyage.status != VOYAGE_ACTIVE) revert InvalidVoyageStatus();
        if (
            vessels[voyage.vesselId].vesselOwner != msg.sender &&
            !isCaptain[voyage.vesselId][msg.sender]
        ) revert Unauthorized();
        if (
            bytes(fishType).length == 0 ||
            weightGram == 0 ||
            bytes(location).length == 0 ||
            bytes(ipfsCID).length == 0
        ) revert InvalidInput();

        catchId = ++catchCounter;
        catchRecords[catchId] = CatchRecord({
            id: catchId,
            voyageId: voyageId,
            fishType: fishType,
            weightGram: weightGram,
            location: location,
            timestamp: block.timestamp,
            ipfsCID: ipfsCID,
            recorder: msg.sender
        });

        voyageCatchIds[voyageId].push(catchId);
        emit CatchRecorded(
            catchId,
            voyageId,
            msg.sender,
            fishType,
            weightGram,
            ipfsCID
        );
    }

    function completeVoyage(
        uint256 voyageId
    ) external voyageExists(voyageId) {
        Voyage storage voyage = voyages[voyageId];

        if (
            vessels[voyage.vesselId].vesselOwner != msg.sender &&
            !isCaptain[voyage.vesselId][msg.sender]
        ) revert Unauthorized();
        if (
            voyage.status != VOYAGE_ACTIVE ||
            activeVoyageByVessel[voyage.vesselId] != voyageId
        ) revert InvalidVoyageStatus();

        voyage.status = VOYAGE_COMPLETED;
        voyage.arrivalTime = block.timestamp;
        activeVoyageByVessel[voyage.vesselId] = 0;

        emit VoyageCompleted(voyageId, voyage.vesselId, block.timestamp);
    }

    function deactivateVessel(
        uint256 vesselId
    ) external vesselExists(vesselId) onlyVesselOwner(vesselId) {
        if (activeVoyageByVessel[vesselId] != 0) revert InvalidVoyageStatus();
        vessels[vesselId].active = false;
        emit VesselDeactivated(vesselId);
    }

    function getOwnerVessels(address vesselOwner) external view returns (uint256[] memory) {
        return ownerVesselIds[vesselOwner];
    }

    function getVesselVoyages(uint256 vesselId)
        external
        view
        vesselExists(vesselId)
        returns (uint256[] memory)
    {
        return vesselVoyageIds[vesselId];
    }

    function getVoyageCatches(uint256 voyageId)
        external
        view
        voyageExists(voyageId)
        returns (uint256[] memory)
    {
        return voyageCatchIds[voyageId];
    }

    function getVessel(uint256 vesselId)
        external
        view
        vesselExists(vesselId)
        returns (Vessel memory)
    {
        return vessels[vesselId];
    }

    function getVoyage(uint256 voyageId)
        external
        view
        voyageExists(voyageId)
        returns (Voyage memory)
    {
        return voyages[voyageId];
    }

    function getCatchRecord(uint256 catchId)
        external
        view
        returns (CatchRecord memory)
    {
        if (catchId == 0 || catchId > catchCounter) revert CatchNotFound();
        return catchRecords[catchId];
    }

    function verifyCatchRecord(
        uint256 catchId,
        string calldata submittedCID
    ) external view returns (bool) {
        if (catchId == 0 || catchId > catchCounter) return false;
        return keccak256(bytes(catchRecords[catchId].ipfsCID)) ==
            keccak256(bytes(submittedCID));
    }
}
