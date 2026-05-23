import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-configuracion',
  templateUrl: './configuracion.component.html',
  styleUrl: './configuracion.component.css'
})
export class ConfiguracionComponent implements OnInit {

  // Control de tabs activa
  activeTab: string = 'seguridad';

  // Configuraciones de seguridad
  securitySettings = {
    twoFactorEnabled: false,
    sessionTimeout: 60, // minutos
    maxLoginAttempts: 5
  };

  // Configuraciones del sistema
  systemSettings = {
    language: 'es',
    timezone: 'America/Lima',
    theme: 'light'
  };

  // Configuraciones de notificaciones
  notificationSettings = {
    emailEnabled: true,
    appointmentReminders: true,
    lowStockAlerts: true
  };

  // Configuraciones de respaldos
  backupSettings = {
    autoBackupFrequency: 'weekly'
  };

  // Formulario de cambio de contraseña
  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  // Control del formulario de contraseña
  showPasswordForm = false;

  constructor() { }

  ngOnInit(): void {
    // Cargar configuraciones desde el servicio
    this.loadSettings();
  }

  // Cambiar tab activa
  setActiveTab(tab: string): void {
    this.activeTab = tab;
    // Cancelar formulario de contraseña al cambiar de tab
    if (tab !== 'seguridad') {
      this.cancelPasswordChange();
    }
  }

  // Cargar configuraciones
  loadSettings(): void {
    // Aquí se cargarían las configuraciones desde el backend
    console.log('Cargando configuraciones del sistema...');
    // Por ahora usamos datos de ejemplo
  }

  // Guardar todas las configuraciones
  saveAllSettings(): void {
    const allSettings = {
      security: this.securitySettings,
      system: this.systemSettings,
      notifications: this.notificationSettings,
      backup: this.backupSettings
    };

    // Aquí se enviarían todas las configuraciones al backend
    console.log('Guardando configuraciones:', allSettings);
    this.showSuccessMessage('Configuraciones guardadas correctamente');
  }

  // === FUNCIONES DE SEGURIDAD ===

  // Cambiar contraseña
  changePassword(): void {
    this.showPasswordForm = true;
  }

  // Cancelar cambio de contraseña
  cancelPasswordChange(): void {
    this.showPasswordForm = false;
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  // Guardar nueva contraseña
  saveNewPassword(): void {
    if (this.validatePasswordForm()) {
      // Aquí se enviaría al backend
      console.log('Guardando nueva contraseña...');
      this.showSuccessMessage('Contraseña cambiada correctamente');
      this.cancelPasswordChange();
    }
  }

  // Validar formulario de contraseña
  validatePasswordForm(): boolean {
    if (this.passwordForm.currentPassword === '') {
      this.showErrorMessage('Ingresa tu contraseña actual');
      return false;
    }

    if (this.passwordForm.newPassword.length < 6) {
      this.showErrorMessage('La nueva contraseña debe tener al menos 6 caracteres');
      return false;
    }

    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.showErrorMessage('Las contraseñas no coinciden');
      return false;
    }

    return true;
  }

  // Ver historial de sesiones
  viewSessionHistory(): void {
    console.log('Ver historial de sesiones');
    this.showInfoMessage('Historial de sesiones próximamente');
  }

  // === FUNCIONES DE RESPALDOS ===

  // Crear respaldo manual
  createBackup(): void {
    console.log('Creando respaldo del sistema...');
    this.showInfoMessage('Iniciando respaldo del sistema. Esto puede tomar unos minutos...');
    
    // Simular proceso de respaldo
    setTimeout(() => {
      this.showSuccessMessage('Respaldo creado exitosamente');
    }, 3000);
  }

  // Ver historial de respaldos
  viewBackupHistory(): void {
    console.log('Ver historial de respaldos');
    this.showInfoMessage('Historial de respaldos próximamente');
  }

  // === FUNCIONES DE UTILIDAD ===

  // Mensajes de notificación
  showSuccessMessage(message: string): void {
    console.log('SUCCESS:', message);
    // Aquí se integraría con SweetAlert2 o similar
  }

  showErrorMessage(message: string): void {
    console.log('ERROR:', message);
    // Aquí se integraría con SweetAlert2 o similar
  }

  showInfoMessage(message: string): void {
    console.log('INFO:', message);
    // Aquí se integraría con SweetAlert2 o similar
  }
}
