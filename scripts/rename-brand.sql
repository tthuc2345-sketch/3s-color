UPDATE "Setting" SET value = REPLACE(REPLACE(value, 'CONG TY TD DESIGN', 'CONG TY 3S COLOR'), 'TD DESIGN', '3S COLOR') WHERE value LIKE '%TD DESIGN%';
UPDATE "Product" SET description = REPLACE(description, 'TD DESIGN', '3S COLOR') WHERE description LIKE '%TD DESIGN%';
