import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthComponent } from './auth/auth.component';
import { HomeComponent } from './features/home/home.component';
import { AlmacenComponent } from './features/almacen/almacen.component';
import { AuthGuard } from './guards/auth.guard';
import { VerificacionComponent } from './auth/verificacion/verificacion.component';
import { RecuperarComponent } from './auth/recuperar/recuperar.component';
import { PerfilComponent } from './features/perfil/perfil.component';
import { ConfiguracionComponent } from './features/configuracion/configuracion.component';
import { UsuariosComponent } from './features/usuarios/usuarios.component';
import { ListarEmpleadosComponent } from './features/empleados/listar-empleados/listar-empleados.component';
import { RegistrarEmpleadoComponent } from './features/empleados/registrar-empleado/registrar-empleado.component';
import { ModificarEmpleadoComponent } from './features/empleados/modificar-empleado/modificar-empleado.component';
import { DetalleAlmacenComponent } from './features/almacen/detalle-alamcen/detalle-alamcen.component';
import { ListarProveedoresComponent } from './features/proveedores/listar-proveedores/listar-proveedores.component';
import { RegistrarProveedoresComponent } from './features/proveedores/registrar-proveedores/registrar-proveedores.component';
import { EditarProvedoresComponent } from './features/proveedores/editar-provedores/editar-provedores.component';
import { ListarServiciosExternosComponent } from './features/servvicos-externos/listar-servicios-externos/listar-servicios-externos.component';
import { ListarProductosComponent } from './features/oferta/productos/listar-productos/listar-productos.component';
import { RegistrarProductosComponent } from './features/oferta/productos/registrar-productos/registrar-productos.component';
import { EditarProductosComponent } from './features/oferta/productos/editar-productos/editar-productos.component';
import { CrearOrdenCompraComponent } from './features/compras/crear-orden-compra/crear-orden-compra.component';
import { ListarOrdenCompraComponent } from './features/compras/listar-orden-compra/listar-orden-compra.component';
import { ListarDetallesCompraComponent } from './features/compras/listar-detalles-compra/listar-detalles-compra.component';
import { ListarServiciosComponent } from './features/oferta/servicios/listar-servicios/listar-servicios.component';
import { RegistrarServiciosComponent } from './features/oferta/servicios/registrar-servicios/registrar-servicios.component';
import { EditarServiciosComponent } from './features/oferta/servicios/editar-servicios/editar-servicios.component';
import { ListarClienteComponent } from './features/cliente/listar-cliente/listar-cliente.component';
import { RegistrarClienteComponent } from './features/cliente/registrar-cliente/registrar-cliente.component';
import { EditarClienteComponent } from './features/cliente/editar-cliente/editar-cliente.component';
import { RegistrarVentasComponent } from './features/ventas/registrar-ventas/registrar-ventas.component';
import {ListarVentasComponent} from './features/ventas/listar-ventas/listar-ventas.component';
import { RegistrarComponent } from './features/pacientes/registrar/registrar.component';
import { ListarComponent } from './features/pacientes/listar/listar.component';
import { EditatPacientesComponent } from './features/pacientes/editat-pacientes/editat-pacientes.component';
import { CaracteristicasComponent } from './features/pacientes/caracteristicas/caracteristicas.component';
import { HistorialComponent } from './features/pacientes/historial/historial.component';
import { ListarCitasComponent } from './features/citas/listar-citas/listar-citas.component';
import { RegistrarCitasComponent } from './features/citas/registrar-citas/registrar-citas.component';
import { ProcesarDetalleHistorialComponent } from './features/pacientes/procesar-detalle-historial/procesar-detalle-historial.component';
import { DetallesVentaComponent } from './features/ventas/detalles-venta/detalles-venta.component';
import { RecepcionistaComponent } from './features/dashboard/recepcionista/recepcionista.component';
import { AdminComponent } from './features/dashboard/admin/admin.component';
import { VeterinarioComponent } from './features/dashboard/veterinario/veterinario.component';
import { AuthorizationGuard } from './guards/Auhorizationt';
import { DashboardRedirectGuard } from './guards/dashboard-redirect.guard';
import { RoleUser } from './commom/enums/roles.enum';

const routes: Routes = [
  {path: 'login', component: AuthComponent },
  {path: 'recuperar', component: RecuperarComponent },
  {path: 'verificacion', component: VerificacionComponent },
  {path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'home',component: HomeComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'productos/listarProductos',
        component: ListarProductosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'productos/registrarProducto',
        component: RegistrarProductosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'productos/editarProducto/:id',
        component: EditarProductosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'servicios/listarServicios',
        component: ListarServiciosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'servicios/registrarServicio',
        component: RegistrarServiciosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'servicios/editarServicio/:id',
        component: EditarServiciosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'cliente/listar',
        component: ListarClienteComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO] }
      },
      {
        path: 'cliente/registrar',
        component: RegistrarClienteComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO] }
      },
      {
        path: 'cliente/editar/:id',
        component: EditarClienteComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO] }
      },
      {
        path: 'almacen',
        component: AlmacenComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'almacen/:id',
        component: DetalleAlmacenComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'proveedor/listarProveedores',
        component: ListarProveedoresComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'proveedor/registrarProveedor',
        component: RegistrarProveedoresComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'proveedor/editarProveedor/:id',
        component: EditarProvedoresComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'compras/ordenCompra/listar',
        component: ListarOrdenCompraComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.RECEPCIONISTA] }
      },
      {
        path: 'compras/ordenCompra/generar',
        component: CrearOrdenCompraComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'compras/detalleCompra/listar/:id',
        component: ListarDetallesCompraComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.RECEPCIONISTA] }
      },
      {
        path: 'ventas/registrar',
        component: RegistrarVentasComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.RECEPCIONISTA] }
      },
      {
        path: 'ventas/listar',
        component: ListarVentasComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.RECEPCIONISTA] }
      },
      {
        path: 'ventas/detalle/:id',
        component: DetallesVentaComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.RECEPCIONISTA] }
      },
      {
        path: 'servicios-externos',
        component: ListarServiciosExternosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'dashboard/admin',
        component: AdminComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'dashboard/recepcionista',
        component: RecepcionistaComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.RECEPCIONISTA, RoleUser.ADMIN] }
      },
      {
        path: 'dashboard/veterinario',
        component: VeterinarioComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.VETERINARIO, RoleUser.ADMIN] }
      },
      {
        path: 'dashboard',
        canActivate: [DashboardRedirectGuard],
        children: []
      },

      {
        path: 'paciente/registrar/:clienteId',
        component: RegistrarComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO] }
      },
      {
        path: 'paciente/listar',
        component: ListarComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO, RoleUser.RECEPCIONISTA] }
      },
      {
        path: 'paciente/editar/:id',
        component: EditatPacientesComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO] }
      },
      {
        path: 'paciente/caracteristicas',
        component: CaracteristicasComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO] }
      },
      {
        path: 'paciente/historial/:id',
        component: HistorialComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO] }
      },
      {
        path: 'paciente/procedimientos/:pacienteId/:id',
        component: ProcesarDetalleHistorialComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO] }
      },
      {
        path: 'citas/listar',
        component: ListarCitasComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO, RoleUser.RECEPCIONISTA] }
      },
      {
        path: 'citas/registrar/:id',
        component: RegistrarCitasComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN, RoleUser.VETERINARIO, RoleUser.RECEPCIONISTA] }
      },
      {path: 'perfil', component: PerfilComponent},
      {
        path: 'personal/listarEmpleados',
        component: ListarEmpleadosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'personal/agregarEmpleados',
        component: RegistrarEmpleadoComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'personal/editarEmpleados/:id',
        component: ModificarEmpleadoComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'usuarios/listarUsuarios',
        component: UsuariosComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {
        path: 'configuracion',
        component: ConfiguracionComponent,
        canActivate: [AuthorizationGuard],
        data: { role: [RoleUser.ADMIN] }
      },
      {path: '', redirectTo: 'dashboard', pathMatch: 'full'}
    ]
    },
  { path: '**', redirectTo: 'login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
