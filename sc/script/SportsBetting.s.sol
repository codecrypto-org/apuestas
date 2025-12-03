// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import "forge-std/Script.sol";
import "../src/SportsBetting.sol";

contract SportsBettingScript is Script {
    function setUp() public {}

    function run() public {
        // Obtener la private key del entorno o usar una por defecto para desarrollo
        uint256 deployerPrivateKey = vm.envOr(
            "PRIVATE_KEY",
            uint256(0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80)
        );
        
        address deployer = vm.addr(deployerPrivateKey);
        
        console.log("Deploying SportsBetting contract...");
        console.log("Deployer address:", deployer);
        console.log("Deployer balance:", deployer.balance);
        
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy el contrato SportsBetting
        SportsBetting betting = new SportsBetting();
        
        console.log("SportsBetting deployed at:", address(betting));
        console.log("Protocol fee:", betting.protocolFeePercentage(), "/ 10000");
        console.log("Owner:", betting.owner());
        
        // Opcional: Crear un evento de ejemplo para testing
        if (block.chainid == 3133731337) { // Solo en Anvil local
            console.log("\nCreating sample event for testing...");
            
            string[] memory options = new string[](3);
            options[0] = "Real Madrid";
            options[1] = "Barcelona";
            options[2] = "Draw";
            
            uint256 eventId = betting.createEvent(
                "El Clasico",
                "Real Madrid vs Barcelona - La Liga",
                options,
                block.timestamp + 7 days
            );
            
            console.log("Sample event created with ID:", eventId);
            
            (
                ,
                string memory name,
                string memory description,
                ,
                uint256 deadline,
                ,
                ,
                ,
                ,
            ) = betting.getEvent(eventId);
            
            console.log("Event name:", name);
            console.log("Event description:", description);
            console.log("Betting deadline:", deadline);
        }
        
        vm.stopBroadcast();
        
        console.log("\nDeployment completed successfully!");
        console.log("\nNext steps:");
        console.log("1. Connect MetaMask to Anvil (Chain ID: 3133731337)");
        console.log("2. Use contract address:", address(betting));
        console.log("3. Start creating events and placing bets!");
    }
}

