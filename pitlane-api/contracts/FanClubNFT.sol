// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

/**
 * @title FanClubNFT
 * @dev Basic ERC721 contract for representing Fan Club Memberships.
 * - Minting controlled by the Owner (backend server).
 * - Metadata URI can be set for each membership.
 * - Enumerable for easier querying.
 * - Pausable for emergency stops.
 */
contract FanClubNFT is ERC721Enumerable, ERC721URIStorage, Ownable, Pausable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    string private _baseTokenURI; // Optional: Base URI if metadata follows a pattern

    // --- Events ---
    event MembershipMinted(uint256 indexed tokenId, address indexed owner, string tokenURI);
    // event MembershipClaimed(uint256 indexed tokenId, address indexed claimer); // If using claim function

    /**
     * @param name_ The name of the NFT collection (e.g., "Ferrari Fan Club Pass").
     * @param symbol_ The symbol (e.g., "FFCP").
     * @param baseURI_ Optional base URI for token metadata.
     */
    constructor(string memory name_, string memory symbol_, string memory baseURI_)
        ERC721(name_, symbol_)
    {
        _baseTokenURI = baseURI_;
    }

    // --- URI Management ---
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function setBaseURI(string memory baseURI_) public onlyOwner {
        _baseTokenURI = baseURI_;
    }

    // _setTokenURI is provided by ERC721URIStorage
    // tokenURI is provided by ERC721URIStorage

    // --- Minting ---

    /**
     * @dev Mints a new membership NFT. Only callable by the contract owner (backend).
     * @param to The address receiving the membership NFT.
     * @param uri The specific metadata URI for this token.
     * @return tokenId The ID of the newly minted token.
     */
    function mintMembership(address to, string memory uri) public onlyOwner whenNotPaused returns (uint256) {
        _tokenIdCounter.increment();
        uint256 newItemId = _tokenIdCounter.current();
        _safeMint(to, newItemId);
        _setTokenURI(newItemId, uri);

        emit MembershipMinted(newItemId, to, uri);
        return newItemId;
    }

     // --- OPTIONAL: Public Claim/Purchase Function ---
     /*
     uint256 public mintPrice = 0.01 ether; // Example price

     function setMintPrice(uint256 newPrice) public onlyOwner {
         mintPrice = newPrice;
     }

     function claimMembership(string memory uri) public payable whenNotPaused {
         require(msg.value == mintPrice, "FanClubNFT: Incorrect Ether sent for claim");
         _tokenIdCounter.increment();
         uint256 newItemId = _tokenIdCounter.current();
         _safeMint(msg.sender, newItemId);
         _setTokenURI(newItemId, uri);

         emit MembershipClaimed(newItemId, msg.sender);
         // No refund needed as require checks exact price
     }

     // Function to allow owner to withdraw funds
     function withdraw() public onlyOwner {
        (bool success, ) = owner().call{value: address(this).balance}("");
        require(success, "FanClubNFT: Withdrawal failed");
     }
     */
     // --- END OPTIONAL Claim ---


    // --- Pausable Control ---
    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }

    // --- OpenZeppelin Overrides (Required for combining extensions) ---
    // The following functions are overrides required by Solidity 0.8 compatibility layer
    // for combining ERC721Enumerable, ERC721URIStorage, Pausable.

    function _beforeTokenTransfer(address from, address to, uint256 tokenId, uint256 batchSize)
        internal
        override(ERC721, ERC721Enumerable)
        whenNotPaused
    {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
