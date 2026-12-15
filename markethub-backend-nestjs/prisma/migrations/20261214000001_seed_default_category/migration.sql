INSERT INTO "categories" ("id", "name", "description", "createdAt")
VALUES (
    '66cc74a5-ab16-44b9-9e92-48e25cffa41e',
    'Geral',
    'Categoria padrão criada para o cadastro rápido de produtos.',
    CURRENT_TIMESTAMP
)
ON CONFLICT ("id") DO UPDATE
SET "name" = EXCLUDED."name",
    "description" = EXCLUDED."description";
