# Bull - Sistema Integral de Gestión Veterinaria

![Licencia](https://img.shields.io/badge/license-MIT-blue.svg)
![Backend](https://img.shields.io/badge/backend-REST__API-orange.svg)
![Docker](https://img.shields.io/badge/docker-ready-blue.svg)

**Bull** es una plataforma web corporativa diseñada para centralizar, automatizar y optimizar la administración operativa y médica de clínicas veterinarias. El sistema resuelve problemas críticos de fragmentación de datos mediante una arquitectura modular y escalable, garantizando la consistencia de la información y la eficiencia en la atención al paciente.

---

## 🚀 Características y Módulos Clave

El sistema está dividido en módulos independientes y altamente integrados:

*   **Historial Clínico Digital:** Registro pormenorizado de antecedentes médicos, consultas, diagnósticos, recetas, vacunas y evolución temporal de cada paciente.
*   **Gestión y Agendamiento de Citas:** Control del calendario clínico, asignación de turnos médicos y optimización del flujo de pacientes para evitar cuellos de botella.
*   **Control de Farmacia e Inventario:** Monitoreo estricto de existencias (stock), control de fechas de caducidad y automatización de la dispensación de medicamentos vinculada directamente a las recetas de consulta.

---

## 🛠️ Stack Tecnológico y Arquitectura

Para asegurar un software mantenible, de alta disponibilidad y fácil de escalar, se aplicaron las mejores prácticas de la industria:

*   **Arquitectura de Software:** Diseño basado en capas utilizando el **Repository Pattern (Patrón Repositorio)** y Servicios independientes para separar de manera estricta la lógica de negocio del acceso a datos.
*   **Backend:** Construcción de una **API REST** robusta, eficiente y segura para el consumo del cliente.
*   **Base de Datos:** Modelo relacional optimizado en **SQL**, gestionando la integridad referencial y procedimientos eficientes mediante herramientas de administración avanzada.
*   **DevOps & Infraestructura:** Contenerización completa mediante **Docker** y **Docker Compose** para garantizar la portabilidad y paridad entre los entornos de desarrollo y producción.

---

## 📦 Requisitos Previos

Antes de desplegar el proyecto, asegúrate de tener instalado en tu sistema local:

*   [Docker](https://www.docker.com/get-started) (Versión 20.10 o superior)
*   [Docker Compose](https://docs.docker.com/compose/install/) (Versión v2 o superior)
*   Un cliente Git.
*   Un gestor de base de datos o API Client (como **DBeaver** o **Bruno**) para pruebas de endpoints y persistencia.

---

## 🚀 Guía de Despliegue (Local / Desarrollo)

Sigue estos pasos para poner en marcha el entorno de desarrollo de forma automatizada mediante contenedores:

### 1. Clonar el repositorio
```bash
git clone [https://github.com/tu-usuario/bull-veterinaria.git](https://github.com/tu-usuario/bull-veterinaria.git)
cd bull-veterinaria
