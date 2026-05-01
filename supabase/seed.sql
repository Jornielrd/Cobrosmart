-- Insertar email de prueba en lista VIP
-- Reemplaza con tu email real para pruebas
INSERT INTO approved_emails (email) 
VALUES ('admin@cobrosmart.rd')
ON CONFLICT DO NOTHING;

-- Nota: Para crear un tenant y perfil manual, sigue las instrucciones del README.
