import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthComponent } from './auth/auth.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HomeComponent } from './features/home/home.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { ResourceInterceptor } from './interceptors/resource.interceptor';
import { refreshtokenInterceptor } from './interceptors/refreshtoken.interceptor';
import { AlmacenComponent } from './features/almacen/almacen.component';
import { AuthGuard } from './guards/auth.guard';
import { CookieService } from 'ngx-cookie-service';
import { VerificacionComponent } from './auth/verificacion/verificacion.component';
import { RecuperarComponent } from './auth/recuperar/recuperar.component';
import { PerfilComponent } from './features/perfil/perfil.component';
import { ConfiguracionComponent } from './features/configuracion/configuracion.component';
import { UsuariosComponent } from './features/usuarios/usuarios.component';
import { RegistrarEmpleadoComponent } from './features/empleados/registrar-empleado/registrar-empleado.component';
import { ListarEmpleadosComponent } from './features/empleados/listar-empleados/listar-empleados.component';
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
import { ListarVentasComponent } from './features/ventas/listar-ventas/listar-ventas.component';
import { RegistrarVentasComponent } from './features/ventas/registrar-ventas/registrar-ventas.component';
import { ProductosSelectorComponent } from './features/ventas/components/productos-selector/productos-selector.component';
import { ServiciosSelectorComponent } from './features/ventas/components/servicios-selector/servicios-selector.component';
import { RegistrarComponent } from './features/pacientes/registrar/registrar.component';
import { ListarComponent } from './features/pacientes/listar/listar.component';
import { CaracteristicasComponent } from './features/pacientes/caracteristicas/caracteristicas.component';
import { EditatPacientesComponent } from './features/pacientes/editat-pacientes/editat-pacientes.component';
import { HistorialComponent } from './features/pacientes/historial/historial.component';
import { ListarCitasComponent } from './features/citas/listar-citas/listar-citas.component';
import { RegistrarCitasComponent } from './features/citas/registrar-citas/registrar-citas.component';
import { ProcesarDetalleHistorialComponent } from './features/pacientes/procesar-detalle-historial/procesar-detalle-historial.component';
import { DetallesVentaComponent } from './features/ventas/detalles-venta/detalles-venta.component';
import { FilesComponent } from './commom/files/files.component';
import { AdminComponent } from './features/dashboard/admin/admin.component';
import { RecepcionistaComponent } from './features/dashboard/recepcionista/recepcionista.component';
import { VeterinarioComponent } from './features/dashboard/veterinario/veterinario.component';
import { AuthorizationGuard } from './guards/Auhorizationt';
import { DashboardRedirectGuard } from './guards/dashboard-redirect.guard';


@NgModule({
  declarations: [
    AppComponent,
    AuthComponent,
    HomeComponent,
    AlmacenComponent,
    VerificacionComponent,
    RecuperarComponent,
    PerfilComponent,
    ConfiguracionComponent,
    UsuariosComponent,
    RegistrarEmpleadoComponent,
    ListarEmpleadosComponent,
    ModificarEmpleadoComponent,
    DetalleAlmacenComponent,
    ListarProveedoresComponent,
    RegistrarProveedoresComponent,
    EditarProvedoresComponent,
    ListarServiciosExternosComponent,
    ListarProductosComponent,
    RegistrarProductosComponent,
    EditarProductosComponent,
    CrearOrdenCompraComponent,
    ListarOrdenCompraComponent,
    ListarDetallesCompraComponent,
    ListarServiciosComponent,
    RegistrarServiciosComponent,
    EditarServiciosComponent,
    ListarClienteComponent,
    RegistrarClienteComponent,
    EditarClienteComponent,
    ListarVentasComponent,
    RegistrarVentasComponent,
    ProductosSelectorComponent,
    ServiciosSelectorComponent,
    RegistrarComponent,
    ListarComponent,
    CaracteristicasComponent,
    EditatPacientesComponent,
    HistorialComponent,
    ListarCitasComponent,
    RegistrarCitasComponent,
    ProcesarDetalleHistorialComponent,
    DetallesVentaComponent,
    FilesComponent,
    AdminComponent,
    RecepcionistaComponent,
    VeterinarioComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [
    AuthGuard,
    AuthorizationGuard,
    DashboardRedirectGuard,
    { provide: HTTP_INTERCEPTORS, useClass: ResourceInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: refreshtokenInterceptor, multi: true },
    CookieService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
