import { IsEnum, IsIn, IsOptional, IsString, Length, Matches, MaxLength, ValidateIf } from 'class-validator';
import { UserRole } from '../entities/user.entity';
import { VALID_DEPARTMENT_SLUGS } from '../../auth/orizaba';

export class UpdateUserRoleDto {
  @IsOptional()
  @IsEnum(UserRole, { message: 'El rol proporcionado no es válido.' })
  role?: UserRole;

  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== '')
  @IsIn(VALID_DEPARTMENT_SLUGS, {
    message: 'El departamento seleccionado no es válido.',
  })
  department?: string | null;
}

const NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/;

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Length(5, 60, { message: 'El nombre debe tener entre 5 y 60 caracteres.' })
  @Matches(NAME_RE, { message: 'El nombre solo puede llevar letras, espacios, guion y apóstrofo.' })
  displayName?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9 +()-]{7,20}$/, { message: 'El teléfono no es válido.' })
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  cadastralKey?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  propertyAddress?: string;

  @IsOptional()
  @IsIn(['Urbano', 'Rústico'])
  propertyType?: 'Urbano' | 'Rústico';

  @IsOptional()
  @IsString()
  @MaxLength(30)
  waterAccount?: string;

  @IsOptional()
  @IsString()
  @MaxLength(12)
  vehiclePlates?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  driverLicense?: string;
}
