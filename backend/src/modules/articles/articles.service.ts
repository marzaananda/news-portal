// src/modules/articles/articles.service.ts
// Thin orchestrator — controller tetap import satu service ini saja
import { Injectable, ForbiddenException } from '@nestjs/common';
import { ArticleCrudService } from './service/article-crud.service';
import { ArticleMutationService } from './service/article-mutation.service';
import { ArticleQueryService } from './service/article-query.service';
import { CreateArticleDto }  from './dto/create-article.dto';
import { UpdateArticleDto }  from './dto/update-article.dto';
import { ArticleQueryDto }   from './dto/article-query.dto';

@Injectable()
export class ArticlesService {
  constructor(
    private crud:     ArticleCrudService,
    private mutation: ArticleMutationService,
    private query:    ArticleQueryService,
  ) {}

  create(dto: CreateArticleDto, authorId: string)                         { return this.crud.create(dto, authorId); }
  findAll(query: ArticleQueryDto)                                         { return this.crud.findAll(query); }
  findOne(id: string)                                                     { return this.crud.findOne(id); }
  findBySlug(slug: string)                                                { return this.crud.findBySlug(slug); }
  remove(id: string, userId: string, userRole: string) {
    if (userRole !== 'ADMIN') throw new ForbiddenException('Only admin can delete articles');
    return this.crud.remove(id);
  }

  update(id: string, dto: UpdateArticleDto, userId: string, role: string) { return this.mutation.update(id, dto, userId, role); }
  publish(id: string, userId: string, role: string)                       { return this.mutation.publish(id, userId, role); }
  archive(id: string, userId: string, role: string)                       { return this.mutation.archive(id, userId, role); }

  getMyArticles(userId: string, query: ArticleQueryDto)                   { return this.query.getMyArticles(userId, query); }
  getRelatedArticles(articleId: string, limit?: number)                   { return this.query.getRelatedArticles(articleId, limit); }
  getArticlesByAuthor(authorId: string, query: ArticleQueryDto)           { return this.query.getArticlesByAuthor(authorId, query); }
  getArchive()                                                            { return this.query.getArchive(); }
}