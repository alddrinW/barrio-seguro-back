import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { dbRateLimit } from "../../utils/rate-limit.js";
import { registerSchema, loginSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from "./auth.schemas.js";

const router = Router();

router.post("/register", validateRequest({ body: registerSchema }), AuthController.register);
router.post("/login", validateRequest({ body: loginSchema }), AuthController.login);
router.get("/profile", authenticateToken, AuthController.getProfile);

router.post(
  "/forgot-password",
  dbRateLimit("forgot-password", 5, 15 * 60 * 1000),
  validateRequest({ body: forgotPasswordSchema }),
  AuthController.forgotPassword
);
router.post(
  "/reset-password",
  dbRateLimit("reset-password", 10, 15 * 60 * 1000),
  validateRequest({ body: resetPasswordSchema }),
  AuthController.resetPassword
);

// Cambio de contraseña (exige la actual e invalida sesiones). PUT /change-password se mantiene por compatibilidad
router.patch("/password", authenticateToken, validateRequest({ body: changePasswordSchema }), AuthController.changePassword);
router.put("/change-password", authenticateToken, validateRequest({ body: changePasswordSchema }), AuthController.changePassword);

export default router;
