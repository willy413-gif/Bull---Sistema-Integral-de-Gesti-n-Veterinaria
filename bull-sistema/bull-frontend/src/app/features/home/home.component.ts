import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { TokenService } from '../../services/token.service';
import { Router } from '@angular/router';
import { PerfilService } from '../../services/perfil.service';
import { perfilResumenDto } from './dto/user.dto';
import { RoleUser } from '../../commom/enums/roles.enum';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {

  resumenperfil?: perfilResumenDto;
  // Propiedades para manejar el estado del menú
  isUserDropdownOpen = false;
  activeMenuItem = 'dashboard';
  activeSubmenu: string | null = null;

  // Propiedades para roles
  userRole: string = '';
  RoleUser = RoleUser;



  constructor(
    private authService: AuthService,
    private tokenService: TokenService,
    private PerfilService: PerfilService,
    private router: Router
  ) {
    this.userRole = this.tokenService.getRoleUser();
  }

  ngOnInit(): void {
    this.getResumenPerfil();
  }

  toggleUserDropdown(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.isUserDropdownOpen = !this.isUserDropdownOpen;
  }

  closeUserDropdown(): void {
    this.isUserDropdownOpen = false;
  }

  getResumenPerfil(): void {
    this.PerfilService.getResumenPerfil().subscribe({
      next: (data) => {
        this.resumenperfil = data;
      },
      error: (err) => {
        console.error('Error al obtener el resumen del perfil:', err);
        // Si no hay empleado asociado, usar valores por defecto
        if (err.status === 404) {
          this.resumenperfil = {
            nombre: 'Usuario',
            apellido: 'Sistema',
            cargo: 'Administrador'
          };
        }
      }
    });
  }

  goToProfile(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.router.navigate(['home/perfil']);
    this.closeUserDropdown();
  }

  goToSettings(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.router.navigate(['home/configuracion']);
    this.closeUserDropdown();
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['']);
    });
  }

  // Métodos para el menú principal
  setActiveMenuItem(menuItem: string, event?: Event, route?: string): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();

    }
    // Cambiar el item activo y cerrar todos los submenús
    this.activeMenuItem = menuItem;
    this.activeSubmenu = null;

    if (route) {
      this.router.navigate([route]);
    }
  }

  toggleSubmenu(submenu: string, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    // Cambiar el item principal activo cuando se abre un submenú
    this.activeMenuItem = submenu;

    if (this.activeSubmenu === submenu) {
      this.activeSubmenu = null; // Cerrar si ya está abierto
      this.activeMenuItem = 'dashboard'; // Volver a dashboard si se cierra
    } else {
      this.activeSubmenu = submenu; // Abrir el submenú seleccionado
    }
  }

  navigateTo(route: string, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.router.navigate([route]);
  }

  // Métodos para validación de roles
  isAdmin(): boolean {
    return this.userRole === RoleUser.ADMIN;
  }

  isVeterinario(): boolean {
    return this.userRole === RoleUser.VETERINARIO;
  }

  isRecepcionista(): boolean {
    return this.userRole === RoleUser.RECEPCIONISTA;
  }

  // Métodos para verificar acceso a módulos específicos
  canAccessAdmin(): boolean {
    return this.isAdmin();
  }

  canAccessVentas(): boolean {
    return this.isAdmin() || this.isRecepcionista();
  }

  canAccessCompras(): boolean {
    return this.isAdmin() || this.isRecepcionista();
  }

  canAccessPersonal(): boolean {
    return this.isAdmin();
  }

  canAccessUsuarios(): boolean {
    return this.isAdmin();
  }

  canAccessClientes(): boolean {
    return this.isAdmin() || this.isVeterinario();
  }

  canAccessPacientes(): boolean {
    return this.isAdmin() || this.isVeterinario() || this.isRecepcionista();
  }

  canAccessCitas(): boolean {
    return this.isAdmin() || this.isVeterinario() || this.isRecepcionista();
  }

  canAccessProductos(): boolean {
    return this.isAdmin();
  }

  canAccessServicios(): boolean {
    return this.isAdmin();
  }

  canAccessProveedores(): boolean {
    return this.isAdmin();
  }

  canAccessAlmacen(): boolean {
    return this.isAdmin();
  }

  canAccessServiciosExternos(): boolean {
    return this.isAdmin();
  }

  canAccessConfiguracion(): boolean {
    return this.isAdmin();
  }


}
