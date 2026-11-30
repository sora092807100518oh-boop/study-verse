ALTER TABLE `shopPurchases` ADD `purchaseKey` varchar(180);--> statement-breakpoint
ALTER TABLE `shopPurchases` ADD CONSTRAINT `shop_purchases_purchase_key_unique` UNIQUE(`purchaseKey`);
