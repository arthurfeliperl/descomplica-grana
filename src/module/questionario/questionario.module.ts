import {
  Body, CanActivate, Controller, ExecutionContext, Get, Injectable, Module,
  Post, Query, UnauthorizedException, UseGuards,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import { QuestionarioService, type Envio } from './questionario.service.js';
 
// Só quem tem a chave (a equipe) consulta perfis por e-mail
@Injectable()
class ChaveGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const recebida = Buffer.from(context.switchToHttp().getRequest().headers['x-api-key'] ?? '');
    const certa = Buffer.from(process.env.API_KEY ?? '');
    if (!certa.length || recebida.length !== certa.length || !timingSafeEqual(recebida, certa)) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
 
@Controller()
class QuestionarioController {
  constructor(private readonly service: QuestionarioService) {}
 
  @Post('questionarios')
  registrar(@Body() envio: Envio) {
    return this.service.registrar(envio);
  }
 
  @Get('perfil/ativo')
  @UseGuards(ChaveGuard)
  perfilAtivo(@Query('email') email: string) {
    return this.service.perfilAtivo(email);
  }
}
 
@Module({
  imports: [ConfigModule.forRoot()],
  controllers: [QuestionarioController],
  providers: [QuestionarioService],
})
export class QuestionarioModule {}