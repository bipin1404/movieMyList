import { Controller, Post, Delete, Get, Body, Param, Query, Req } from '@nestjs/common';
import { MyListService } from './mylist.service';
import { AddItemDto } from './dto/add-item.dto';
import { ListQueryDto } from './dto/list-query.dto';

// Swagger decorators
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiQuery } from '@nestjs/swagger';

@ApiTags('mylist')
@Controller('mylist')
export class MyListController {
  constructor(private readonly myListService: MyListService) {}

  @Post()
  @ApiOperation({ summary: 'Add an item to My List' })
  @ApiBody({ description: 'Item to add', type: AddItemDto })
  @ApiResponse({ status: 201, description: 'Item added successfully' })
  @ApiResponse({ status: 409, description: 'Item already in list' })
  async add(@Req() req: any, @Body() dto: AddItemDto) {
    const userId = req.user.id;
    const item = await this.myListService.addItem(userId, dto as any);
    return { status: 'ok', item };
  }

  @Delete(':contentId')
  @ApiOperation({ summary: 'Remove an item from My List' })
  @ApiResponse({ status: 200, description: 'Item removed successfully' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async remove(@Req() req: any, @Param('contentId') contentId: string) {
    const userId = req.user.id;
    const item = await this.myListService.removeItem(userId, contentId);
    return { status: 'ok', item };
  }

  @Get()
  @ApiOperation({ summary: 'List items in My List (paginated)' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: Number })
  @ApiResponse({ status: 200, description: 'Paginated list returned' })
  async list(@Req() req: any, @Query() query: ListQueryDto) {
    const userId = req.user.id;
    const res = await this.myListService.listItems(userId, query.page, query.limit);
    return res;
  }
}
