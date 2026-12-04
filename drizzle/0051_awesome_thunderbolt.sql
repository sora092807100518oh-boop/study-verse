ALTER TABLE `smartNotificationSettings` ADD `nextNotifyAt` timestamp;
UPDATE `smartNotificationSettings`
SET `nextNotifyAt` = DATE_ADD(NOW(), INTERVAL 1 HOUR)
WHERE `enabled` = 1 AND `nextNotifyAt` IS NULL;
